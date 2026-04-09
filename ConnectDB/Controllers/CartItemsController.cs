using System.Security.Claims;
using ConnectDB.Data;
using ConnectDB.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ConnectDB.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class CartItemsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public CartItemsController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/CartItems/all
        [HttpGet("all")]
        public async Task<IActionResult> GetAllCarts()
        {
            var cartItems = await _context.CartItems
                .Include(c => c.User)
                .Include(c => c.ProductVariant)
                    .ThenInclude(v => v.Product)
                .Include(c => c.ProductVariant)
                    .ThenInclude(v => v.AttributeColor)
                .Include(c => c.ProductVariant)
                    .ThenInclude(v => v.AttributeSize)
                .OrderByDescending(c => c.AddedDate)
                .Select(c => new
                {
                    c.Id,
                    CustomerName = c.User.FullName ?? c.User.Username,
                    c.Quantity,
                    ProductName = c.ProductVariant.Product.Name,
                    Image = c.ProductVariant.Product.Image,
                    Price = c.ProductVariant.Product.DiscountPrice ?? c.ProductVariant.Product.Price,
                    Color = c.ProductVariant.AttributeColor != null ? c.ProductVariant.AttributeColor.Name : "N/A",
                    Size = c.ProductVariant.AttributeSize != null ? c.ProductVariant.AttributeSize.Name : "N/A",
                    SubTotal = (c.ProductVariant.Product.DiscountPrice ?? c.ProductVariant.Product.Price) * c.Quantity,
                    AddedDate = c.AddedDate
                })
                .ToListAsync();

            return Ok(cartItems);
        }

        private int GetCurrentUserId()
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (int.TryParse(userIdStr, out int userId))
            {
                return userId;
            }
            throw new Exception("User ID not found in token");
        }

        // GET: api/CartItems/my-cart
        [HttpGet("my-cart")]
        public async Task<IActionResult> GetMyCart()
        {
            try
            {
                int userId = GetCurrentUserId();

                var cartItems = await _context.CartItems
                    .Include(c => c.ProductVariant)
                        .ThenInclude(v => v.Product)
                    .Include(c => c.ProductVariant)
                        .ThenInclude(v => v.AttributeColor)
                    .Include(c => c.ProductVariant)
                        .ThenInclude(v => v.AttributeSize)
                    .Where(c => c.UserId == userId)
                    .OrderByDescending(c => c.AddedDate)
                    .Select(c => new
                    {
                        c.Id,
                        c.VariantId,
                        c.Quantity,
                        ProductName = c.ProductVariant.Product.Name,
                        Image = c.ProductVariant.Product.Image,
                        Price = c.ProductVariant.Product.DiscountPrice ?? c.ProductVariant.Product.Price,
                        Color = c.ProductVariant.AttributeColor != null ? c.ProductVariant.AttributeColor.Name : "N/A",
                        Size = c.ProductVariant.AttributeSize != null ? c.ProductVariant.AttributeSize.Name : "N/A",
                        SubTotal = (c.ProductVariant.Product.DiscountPrice ?? c.ProductVariant.Product.Price) * c.Quantity
                    })
                    .ToListAsync();

                var totalCartPrice = cartItems.Sum(item => item.SubTotal);

                return Ok(new
                {
                    Items = cartItems,
                    TotalPrice = totalCartPrice
                });
            }
            catch (Exception ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
        }

        public class AddToCartDto
        {
            public int VariantId { get; set; }
            public int Quantity { get; set; } = 1;
        }

        // POST: api/CartItems/add
        [HttpPost("add")]
        public async Task<IActionResult> AddToCart([FromBody] AddToCartDto dto)
        {
            int userId = GetCurrentUserId();

            // Kiểm tra Variant có tồn tại không
            var variant = await _context.ProductVariants.FindAsync(dto.VariantId);
            if (variant == null || variant.IsDeleted)
            {
                return NotFound(new { message = "Sản phẩm không tồn tại hoặc đã bị xóa." });
            }

            // Kiểm tra hàng trong kho
            if (variant.TotalStock < dto.Quantity)
            {
                return BadRequest(new { message = "Số lượng trong kho không đủ." });
            }

            // Kiểm tra xem đã có trong giỏ chưa
            var existingItem = await _context.CartItems
                .FirstOrDefaultAsync(c => c.UserId == userId && c.VariantId == dto.VariantId);

            if (existingItem != null)
            {
                // Nếu có rồi thì cộng dồn số lượng
                if (existingItem.Quantity + dto.Quantity > variant.TotalStock)
                {
                    return BadRequest(new { message = "Số lượng tổng trong giỏ vượt quá tồn kho." });
                }
                existingItem.Quantity += dto.Quantity;
            }
            else
            {
                // Nếu chưa có thì tạo mới
                var newItem = new CartItem
                {
                    UserId = userId,
                    VariantId = dto.VariantId,
                    Quantity = dto.Quantity,
                    AddedDate = DateTime.Now
                };
                _context.CartItems.Add(newItem);
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Đã thêm vào giỏ hàng thành công!" });
        }

        public class UpdateQuantityDto
        {
            public int Quantity { get; set; }
        }

        // PUT: api/CartItems/{id}/update-quantity
        [HttpPut("{id:int}/update-quantity")]
        public async Task<IActionResult> UpdateQuantity(int id, [FromBody] UpdateQuantityDto dto)
        {
            int userId = GetCurrentUserId();

            var cartItem = await _context.CartItems
                .Include(c => c.ProductVariant)
                .FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);

            if (cartItem == null)
            {
                return NotFound(new { message = "Sản phẩm không có trong giỏ." });
            }

            if (dto.Quantity <= 0)
            {
                _context.CartItems.Remove(cartItem);
            }
            else
            {
                if (dto.Quantity > cartItem.ProductVariant.TotalStock)
                {
                    return BadRequest(new { message = "Số lượng vượt quá tồn kho." });
                }
                cartItem.Quantity = dto.Quantity;
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Đã cập nhật số lượng." });
        }

        // DELETE: api/CartItems/{id}
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> RemoveFromCart(int id)
        {
            int userId = GetCurrentUserId();

            var cartItem = await _context.CartItems
                .FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);

            if (cartItem == null)
            {
                return NotFound();
            }

            _context.CartItems.Remove(cartItem);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Đã xóa sản phẩm khỏi giỏ hàng." });
        }
        // POST: api/CartItems/admin
        [HttpPost("admin")]
        public async Task<IActionResult> AdminAddToCart([FromBody] AdminCartDto dto)
        {
            var variant = await _context.ProductVariants.FindAsync(dto.VariantId);
            if (variant == null || variant.IsDeleted) return NotFound(new { message = "Sản phẩm không tồn tại." });
            if (variant.TotalStock < dto.Quantity) return BadRequest(new { message = "Số lượng trong kho không đủ." });

            var existingItem = await _context.CartItems.FirstOrDefaultAsync(c => c.UserId == dto.UserId && c.VariantId == dto.VariantId);
            if (existingItem != null)
            {
                if (existingItem.Quantity + dto.Quantity > variant.TotalStock) return BadRequest(new { message = "Số lượng tổng vượt quá tồn kho." });
                existingItem.Quantity += dto.Quantity;
            }
            else
            {
                var newItem = new CartItem
                {
                    UserId = dto.UserId,
                    VariantId = dto.VariantId,
                    Quantity = dto.Quantity,
                    AddedDate = DateTime.Now
                };
                _context.CartItems.Add(newItem);
            }
            await _context.SaveChangesAsync();
            return Ok(new { message = "Đã thêm vào giỏ hàng thành công!" });
        }

        // PUT: api/CartItems/admin/{id}
        [HttpPut("admin/{id:int}")]
        public async Task<IActionResult> AdminUpdateCart(int id, [FromBody] AdminCartDto dto)
        {
            var cartItem = await _context.CartItems.Include(c => c.ProductVariant).FirstOrDefaultAsync(c => c.Id == id);
            if (cartItem == null) return NotFound(new { message = "Sản phẩm không có trong giỏ." });

            if (dto.Quantity <= 0)
            {
                _context.CartItems.Remove(cartItem);
            }
            else
            {
                var variant = await _context.ProductVariants.FindAsync(dto.VariantId);
                if (variant == null) return NotFound(new { message = "Sản phẩm không tồn tại." });
                if (dto.Quantity > variant.TotalStock) return BadRequest(new { message = "Số lượng vượt quá tồn kho." });
                
                cartItem.UserId = dto.UserId;
                cartItem.VariantId = dto.VariantId;
                cartItem.Quantity = dto.Quantity;
            }
            await _context.SaveChangesAsync();
            return Ok(new { message = "Đã cập nhật giỏ hàng." });
        }

        // DELETE: api/CartItems/admin/{id}
        [HttpDelete("admin/{id:int}")]
        public async Task<IActionResult> AdminRemoveFromCart(int id)
        {
            var cartItem = await _context.CartItems.FirstOrDefaultAsync(c => c.Id == id);
            if (cartItem == null) return NotFound();

            _context.CartItems.Remove(cartItem);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Đã xóa sản phẩm khỏi giỏ hàng." });
        }
    }

    public class AdminCartDto
    {
        public int UserId { get; set; }
        public int VariantId { get; set; }
        public int Quantity { get; set; }
    }
}
