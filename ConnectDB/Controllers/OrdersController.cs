using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ConnectDB.Data;
using ConnectDB.Models;
using ConnectDB.Services;
using Microsoft.AspNetCore.SignalR;
using ConnectDB.Hubs;
using Microsoft.Extensions.Caching.Memory;

namespace ConnectDB.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class OrdersController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IShippingService _shippingService;
        private readonly IEmailService _emailService;
        private readonly IHubContext<NotificationHub> _hubContext;
        private readonly IRedisService _redisService;
        private readonly IMemoryCache _cache;

        public OrdersController(AppDbContext context, IEmailService emailService, IShippingService shippingService, IHubContext<NotificationHub> hubContext, IMemoryCache cache, IRedisService redisService = null)
        {
            _context = context;
            _emailService = emailService;
            _shippingService = shippingService;
            _hubContext = hubContext;
            _cache = cache;
            _redisService = redisService;
        }

        // GET: api/Orders
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Order>>> GetOrder()
        {
            return await _context.Orders.Include(o => o.User).Include(o => o.OrderDetails).ThenInclude(od => od.ProductVariant).ThenInclude(pv => pv.Product).Include(o => o.OrderDetails).ThenInclude(od => od.ProductVariant).ThenInclude(pv => pv.AttributeSize).Include(o => o.OrderDetails).ThenInclude(od => od.ProductVariant).ThenInclude(pv => pv.AttributeColor).Where(o => !o.IsDeleted).ToListAsync();
        }

        // GET: api/Orders/trash
        [HttpGet("trash")]
        public async Task<ActionResult<IEnumerable<Order>>> GetTrash()
        {
            return await _context.Orders.Include(o => o.User).Include(o => o.OrderDetails).ThenInclude(od => od.ProductVariant).ThenInclude(pv => pv.Product).Include(o => o.OrderDetails).ThenInclude(od => od.ProductVariant).ThenInclude(pv => pv.AttributeSize).Include(o => o.OrderDetails).ThenInclude(od => od.ProductVariant).ThenInclude(pv => pv.AttributeColor).Where(o => o.IsDeleted).ToListAsync();
        }

        // GET: api/Orders/5
        [HttpGet("{id:int}")]
        public async Task<ActionResult<Order>> GetOrder(int id)
        {
            var order = await _context.Orders.Include(o => o.User).Include(o => o.OrderDetails).ThenInclude(od => od.ProductVariant).ThenInclude(pv => pv.Product).Include(o => o.OrderDetails).ThenInclude(od => od.ProductVariant).ThenInclude(pv => pv.AttributeSize).Include(o => o.OrderDetails).ThenInclude(od => od.ProductVariant).ThenInclude(pv => pv.AttributeColor).FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
            {
                return NotFound();
            }

            return order;
        }

        // PUT: api/Orders/5/cancel
        [HttpPut("{id:int}/cancel")]
        public async Task<IActionResult> CancelOrder(int id)
        {
            var order = await _context.Orders.FindAsync(id);
            if (order == null)
            {
                return NotFound();
            }

            if (order.Status != "Pending" && order.Status != "Confirmed")
            {
                return BadRequest(new { message = "Chỉ có thể hủy đơn hàng đang chờ xử lý hoặc đã xác nhận" });
            }

            order.Status = "Cancelled";
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // PUT: api/Orders/5
        // To protect from overposting attacks, see https://go.microsoft.com/fwlink/?linkid=2123754
        [HttpPut("{id:int}")]
        public async Task<IActionResult> PutOrder(int id, Order order)
        {
            if (id != order.Id)
            {
                return BadRequest();
            }

            _context.Entry(order).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!OrderExists(id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }

            return NoContent();
        }

        // PUT: api/Orders/5/payment-status
        [HttpPut("{id:int}/payment-status")]
        public async Task<IActionResult> PutPaymentStatus(int id, [FromBody] PaymentUpdateDto paymentUpdate)
        {
            if (id != paymentUpdate.Id)
            {
                return BadRequest(new { message = "ID không khớp" });
            }

            var order = await _context.Orders.FindAsync(id);
            if (order == null)
            {
                return NotFound();
            }

            order.PaymentStatus = paymentUpdate.PaymentStatus;
            order.Status = paymentUpdate.Status;

            try
            {
                await _context.SaveChangesAsync();

                // Gửi email khi trạng thái đơn hàng thay đổi
                var user = await _context.Users.FindAsync(order.UserId);
                if (user != null && !string.IsNullOrEmpty(user.Email))
                {
                    string statusVn = order.Status switch
                    {
                        "Confirmed" => "Đã được xác nhận",
                        "Shipping" => "Đang được giao đến bạn",
                        "Completed" => "Đã giao thành công",
                        "Cancelled" => "Đã bị hủy",
                        _ => order.Status
                    };
                    string emailBody = $@"
                        <h2>Cập nhật trạng thái đơn hàng #{order.Id}</h2>
                        <p>Xin chào <strong>{user.FullName ?? user.Username}</strong>,</p>
                        <p>Đơn hàng của bạn hiện đang ở trạng thái: <strong>{statusVn}</strong>.</p>
                        <p>Cảm ơn bạn đã đồng hành cùng Trapstar!</p>";
                    await _emailService.SendEmailAsync(user.Email, $"Cập nhật đơn hàng #{order.Id} - Trapstar", emailBody);
                }
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!OrderExists(id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }

            return NoContent();
        }

        public class PaymentUpdateDto
        {
            public int Id { get; set; }
            public string PaymentStatus { get; set; }
            public string Status { get; set; }
        }

        // POST: api/Orders
        // To protect from overposting attacks, see https://go.microsoft.com/fwlink/?linkid=2123754
        [HttpPost]
        public async Task<ActionResult<Order>> PostOrder([FromBody] Order order)
        {
            if (order == null)
            {
                return BadRequest(new { message = "Dữ liệu đơn hàng không hợp lệ (null)" });
            }

            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList();
                Console.WriteLine("❌ Lỗi validation ModelState:");
                foreach (var err in errors) {
                    Console.WriteLine("- " + err);
                }
                return BadRequest(new { message = "Lỗi dữ liệu đầu vào", errors = errors });
            }

            try
            {
                // Xóa navigation properties để tránh EF cố gắng insert/update User đã tồn tại
                order.User = null;
                order.OrderDate = DateTime.Now;
                
                if (order.OrderDetails != null)
                {
                    foreach (var detail in order.OrderDetails)
                    {
                        detail.Id = 0;
                        detail.Order = null;
                        detail.ProductVariant = null;

                        // Auto-create variant if it doesn't exist (frontend fallback to ProductId)
                        var variantExists = await _context.ProductVariants.AnyAsync(v => v.Id == detail.VariantId);
                        if (!variantExists)
                        {
                            var productExists = await _context.Products.AnyAsync(p => p.Id == detail.VariantId);
                            if (productExists)
                            {
                                int? sizeId = null;
                                if (!string.IsNullOrEmpty(detail.Size)) {
                                    var size = await _context.AttributeSizes.FirstOrDefaultAsync(s => s.Name == detail.Size);
                                    if (size == null) {
                                        size = new AttributeSize { Name = detail.Size };
                                        _context.AttributeSizes.Add(size);
                                        await _context.SaveChangesAsync();
                                    }
                                    sizeId = size.Id;
                                }

                                int? colorId = null;
                                if (!string.IsNullOrEmpty(detail.Color)) {
                                    var color = await _context.AttributeColors.FirstOrDefaultAsync(c => c.Name == detail.Color);
                                    if (color == null) {
                                        color = new AttributeColor { Name = detail.Color };
                                        _context.AttributeColors.Add(color);
                                        await _context.SaveChangesAsync();
                                    }
                                    colorId = color.Id;
                                }

                                var newVariant = new ProductVariant {
                                    ProductId = detail.VariantId,
                                    SizeId = sizeId,
                                    ColorId = colorId,
                                    SKU = "AUTO-" + detail.VariantId + "-" + DateTime.Now.Ticks,
                                    TotalStock = 100
                                };
                                _context.ProductVariants.Add(newVariant);
                                await _context.SaveChangesAsync();
                                detail.VariantId = newVariant.Id;
                            }
                        }

                        // Flash Sale Check & Redis Atomic Decrement & Regular Stock Decrement
                        var variant = await _context.ProductVariants.FindAsync(detail.VariantId);
                        if (variant != null)
                        {
                            if (variant.TotalStock < detail.Quantity)
                            {
                                return BadRequest(new { message = $"Số lượng sản phẩm trong kho không đủ!" });
                            }
                            variant.TotalStock -= detail.Quantity;
                            _context.ProductVariants.Update(variant);

                            var now = DateTime.Now;
                            var flashSale = await _context.FlashSales
                                .FirstOrDefaultAsync(f => f.ProductId == variant.ProductId && f.IsActive && f.StartTime <= now && f.EndTime >= now);

                            if (flashSale != null)
                            {
                                if (_redisService != null)
                                {
                                    string redisKey = $"flashsale_stock_{flashSale.Id}";
                                    long remaining = await _redisService.DecrementAsync(redisKey);
                                    if (remaining < 0)
                                    {
                                        return BadRequest(new { message = $"Sản phẩm '{flashSale.Product?.Name}' trong Flash Sale đã hết hàng!" });
                                    }
                                }
                                
                                if (flashSale.StockQuantity < detail.Quantity)
                                {
                                    return BadRequest(new { message = $"Số lượng sản phẩm Flash Sale không đủ!" });
                                }
                                flashSale.StockQuantity -= detail.Quantity;
                                _context.FlashSales.Update(flashSale);
                            }
                        }
                    }
                }

                // Handle Coupon Usage (Supporting multiple coupons separated by comma)
                if (!string.IsNullOrEmpty(order.CouponCode))
                {
                    var codes = order.CouponCode.Split(',', StringSplitOptions.RemoveEmptyEntries)
                                               .Select(c => c.Trim())
                                               .ToList();
                    
                    foreach (var code in codes)
                    {
                        var coupon = await _context.Coupons.FirstOrDefaultAsync(c => c.Code == code);
                        if (coupon != null)
                        {
                            coupon.UsedCount++;
                            _context.Entry(coupon).State = EntityState.Modified;
                        }
                    }
                }

                order.ShippingFee = await _shippingService.CalculateShippingFeeAsync(order);
                _context.Orders.Add(order);
                await _context.SaveChangesAsync();

                // Gửi email xác nhận
                if (order.UserId != 0)
                {
                    var user = await _context.Users.FindAsync(order.UserId);
                    if (user != null && !string.IsNullOrEmpty(user.Email))
                    {
                        string emailBody = $@"
                            <h2>Cảm ơn bạn đã đặt hàng tại Trapstar!</h2>
                            <p>Xin chào <strong>{user.FullName ?? user.Username}</strong>,</p>
                            <p>Đơn hàng <strong>#{order.Id}</strong> của bạn đã được đặt thành công.</p>
                            <p><strong>Tổng tiền:</strong> {order.TotalAmount:N0}₫</p>
                            <p><strong>Phương thức thanh toán:</strong> {order.PaymentMethod}</p>
                            <p>Chúng tôi sẽ sớm liên hệ và giao hàng cho bạn. Trân trọng!</p>";
                        await _emailService.SendEmailAsync(user.Email, $"Xác nhận đơn hàng #{order.Id} từ Trapstar", emailBody);
                    }
                }

                // Push real-time notification to Admin Dashboard
                await _hubContext.Clients.All.SendAsync("ReceiveNotification", $"Có đơn hàng mới #{order.Id} vừa được đặt thành công!");

                // Evict Home Data Cache so the updated stock quantity is reflected on the homepage immediately
                _cache.Remove("HomeDataCache");

                // Trả về object đơn giản để tránh lỗi vòng lặp JSON
                return Ok(new { id = order.Id, message = "Đã đặt hàng thành công!" });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Error creating order: {ex}");
                var message = ex.InnerException?.Message ?? ex.Message;
                return StatusCode(500, new { message = "Lỗi hệ thống khi lưu đơn hàng", detail = message });
            }
        }

        // DELETE: api/Orders/5
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteOrder(int id)
        {
            var order = await _context.Orders.FindAsync(id);
            if (order == null)
            {
                return NotFound();
            }

            order.IsDeleted = true;
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // PUT: api/Orders/5/restore
        [HttpPut("{id:int}/restore")]
        public async Task<IActionResult> RestoreOrder(int id)
        {
            var order = await _context.Orders.FindAsync(id);
            if (order == null)
            {
                return NotFound();
            }

            order.IsDeleted = false;
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/Orders/5/force
        [HttpDelete("{id:int}/force")]
        public async Task<IActionResult> ForceDeleteOrder(int id)
        {
            var order = await _context.Orders.FindAsync(id);
            if (order == null)
            {
                return NotFound();
            }

            _context.Orders.Remove(order);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool OrderExists(int id)
        {
            return _context.Orders.Any(e => e.Id == id);
        }
    }
}
