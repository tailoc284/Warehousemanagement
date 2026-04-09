using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ConnectDB.Data;
using ConnectDB.Models;

namespace ConnectDB.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CouponsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public CouponsController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/Coupons
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Coupon>>> GetCoupon()
        {
            return await _context.Coupons.ToListAsync();
        }

        // GET: api/Coupons/5
        [HttpGet("{id:int}")]
        public async Task<ActionResult<Coupon>> GetCoupon(int id)
        {
            var coupon = await _context.Coupons.FindAsync(id);

            if (coupon == null)
            {
                return NotFound();
            }

            return coupon;
        }

        // PUT: api/Coupons/5
        // To protect from overposting attacks, see https://go.microsoft.com/fwlink/?linkid=2123754
        [HttpPut("{id:int}")]
        public async Task<IActionResult> PutCoupon(int id, Coupon coupon)
        {
            if (id != coupon.Id)
            {
                return BadRequest();
            }

            _context.Entry(coupon).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!CouponExists(id))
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

        // POST: api/Coupons
        // To protect from overposting attacks, see https://go.microsoft.com/fwlink/?linkid=2123754
        [HttpPost]
        public async Task<ActionResult<Coupon>> PostCoupon(Coupon coupon)
        {
            _context.Coupons.Add(coupon);
            await _context.SaveChangesAsync();

            return CreatedAtAction("GetCoupon", new { id = coupon.Id }, coupon);
        }

        // DELETE: api/Coupons/5
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteCoupon(int id)
        {
            var coupon = await _context.Coupons.FindAsync(id);
            if (coupon == null)
            {
                return NotFound();
            }

            _context.Coupons.Remove(coupon);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // GET: api/Coupons/validate/{code}
        [HttpGet("validate/{code}")]
        public async Task<ActionResult<Coupon>> ValidateCoupon(string code, [FromQuery] int? userId = null, [FromQuery] int? itemCount = null)
        {
            var coupon = await _context.Coupons
                .FirstOrDefaultAsync(c => c.Code == code && c.IsActive);

            if (coupon == null)
            {
                return NotFound(new { message = "Mã giảm giá không tồn tại hoặc đã bị vô hiệu hóa." });
            }

            if (DateTime.Now < coupon.StartDate || DateTime.Now > coupon.EndDate)
            {
                return BadRequest(new { message = "Mã giảm giá đã hết hạn hoặc chưa đến thời gian áp dụng." });
            }

            if (coupon.UsageLimit.HasValue && coupon.UsedCount >= coupon.UsageLimit.Value)
            {
                return BadRequest(new { message = "Mã giảm giá đã đạt giới hạn số lần sử dụng." });
            }

            if (coupon.UserId.HasValue)
            {
                if (!userId.HasValue)
                    return BadRequest(new { message = "Bạn cần đăng nhập để sử dụng mã giảm giá này." });
                if (coupon.UserId.Value != userId.Value)
                    return BadRequest(new { message = "Mã giảm giá này chỉ dành riêng cho một tài khoản cụ thể." });
            }

            if (coupon.TargetAudience == "NewCustomer")
            {
                if (!userId.HasValue) return BadRequest(new { message = "Bạn cần đăng nhập để sử dụng mã giảm giá này." });
                var user = await _context.Users.FindAsync(userId.Value);
                var isUnder15Days = user != null && (DateTime.UtcNow - user.CreatedAt).TotalDays < 15;
                var hasOrders = await _context.Orders.AnyAsync(o => o.UserId == userId.Value && o.Status != "Cancelled");
                if (!isUnder15Days && hasOrders) return BadRequest(new { message = "Mã giảm giá này chỉ dành cho khách hàng mới (tạo tài khoản dưới 15 ngày hoặc chưa mua hàng)." });
            }
            else if (coupon.TargetAudience == "LoyalCustomer")
            {
                if (!userId.HasValue) return BadRequest(new { message = "Bạn cần đăng nhập để sử dụng mã giảm giá này." });
                var completedOrdersCount = await _context.Orders.CountAsync(o => o.UserId == userId.Value && o.Status == "Completed");
                if (completedOrdersCount < 10)
                    return BadRequest(new { message = "Mã giảm giá này chỉ dành cho khách hàng thân thiết (đã hoàn thành từ 10 đơn trở lên)." });
            }

            // Kiểm tra số lượng sản phẩm tối thiểu
            if (coupon.MinItemCount.HasValue && coupon.MinItemCount.Value > 0)
            {
                var currentItemCount = itemCount ?? 0;
                if (currentItemCount < coupon.MinItemCount.Value)
                    return BadRequest(new { message = $"Voucher này yêu cầu đơn hàng có ít nhất {coupon.MinItemCount.Value} sản phẩm. Giỏ hàng của bạn hiện có {currentItemCount} sản phẩm." });
            }

            return coupon;
        }

        [HttpGet("active")]
        public async Task<ActionResult<IEnumerable<Coupon>>> GetActiveCoupons([FromQuery] int? userId = null)
        {
            var now = DateTime.Now;
            var coupons = await _context.Coupons
                .Where(c => c.IsActive && c.StartDate <= now && c.EndDate >= now && (!c.UsageLimit.HasValue || c.UsedCount < c.UsageLimit.Value))
                .Where(c => c.UserId == null || (userId.HasValue && c.UserId == userId.Value))
                .ToListAsync();

            if (userId.HasValue)
            {
                var user = await _context.Users.FindAsync(userId.Value);
                var isUnder15Days = user != null && (DateTime.UtcNow - user.CreatedAt).TotalDays < 15;
                var completedOrdersCount = await _context.Orders.CountAsync(o => o.UserId == userId.Value && o.Status == "Completed");
                var hasOrders = await _context.Orders.AnyAsync(o => o.UserId == userId.Value && o.Status != "Cancelled");

                return coupons.Where(c => 
                    c.TargetAudience == "All" || 
                    (c.TargetAudience == "NewCustomer" && (isUnder15Days || !hasOrders)) || 
                    (c.TargetAudience == "LoyalCustomer" && completedOrdersCount >= 10)
                ).ToList();
            }
            else
            {
                return coupons.Where(c => c.TargetAudience == "All").ToList();
            }
        }

        private bool CouponExists(int id)
        {
            return _context.Coupons.Any(e => e.Id == id);
        }
    }
}
