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
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Configuration;
namespace ConnectDB.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UsersController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly IEmailService _emailService;

        public class UpdateProfileRequest
        {
            public string? FullName { get; set; }
            public string? Email { get; set; }
            public string? PhoneNumber { get; set; }
            public string? Address { get; set; }
            public string? Gender { get; set; }
            public DateTime? Birthday { get; set; }
            public string? AvatarUrl { get; set; }
        }

        public UsersController(AppDbContext context, IConfiguration configuration, IEmailService emailService)
        {
            _context = context;
            _configuration = configuration;
            _emailService = emailService;
        }

        // GET: api/Users
        [HttpGet]
        public async Task<ActionResult<IEnumerable<User>>> GetUsers()
        {
            var users = await _context.Users.Include(u => u.Role).Where(u => !u.IsDeleted).ToListAsync();
            
            var userIds = users.Select(u => u.Id).ToList();
            var orderStats = await _context.Orders
                .Where(o => userIds.Contains(o.UserId))
                .GroupBy(o => o.UserId)
                .Select(g => new {
                    UserId = g.Key,
                    CompletedCount = g.Count(o => o.Status == "Completed"),
                    HasValidOrder = g.Any(o => o.Status != "Cancelled")
                })
                .ToDictionaryAsync(k => k.UserId, v => v);

            foreach (var user in users)
            {
                var isUnder15Days = (DateTime.UtcNow - user.CreatedAt).TotalDays < 15;
                if (orderStats.TryGetValue(user.Id, out var stat))
                {
                    user.CompletedOrdersCount = stat.CompletedCount;
                    if (stat.CompletedCount >= 10) user.CustomerType = "Khách hàng thân thiết";
                    else if (isUnder15Days || !stat.HasValidOrder) user.CustomerType = "Mới";
                    else user.CustomerType = "Khách hàng";
                }
                else
                {
                    user.CompletedOrdersCount = 0;
                    user.CustomerType = "Mới";
                }
            }
            return users;
        }

        // GET: api/Users/trash
        [HttpGet("trash")]
        public async Task<ActionResult<IEnumerable<User>>> GetTrash()
        {
            return await _context.Users.Include(u => u.Role).Where(u => u.IsDeleted).ToListAsync();
        }

        [Microsoft.AspNetCore.Authorization.Authorize]
        [HttpGet("profile")]
        public async Task<ActionResult<User>> GetProfile()
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value 
                            ?? User.FindFirst("nameid")?.Value
                            ?? User.FindFirst("http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier")?.Value;

            User user = null;

            if (!string.IsNullOrEmpty(userIdStr) && int.TryParse(userIdStr, out int userId))
            {
                user = await _context.Users.Include(u => u.Role).FirstOrDefaultAsync(u => u.Id == userId);
            }

            if (user == null)
            {
                var username = User.Identity?.Name 
                               ?? User.FindFirst(ClaimTypes.Name)?.Value 
                               ?? User.FindFirst("sub")?.Value 
                               ?? User.FindFirst("unique_name")?.Value;

                if (!string.IsNullOrEmpty(username))
                {
                    user = await _context.Users.Include(u => u.Role).FirstOrDefaultAsync(u => u.Username == username);
                }
            }

            if (user == null || user.IsDeleted)
            {
                return Unauthorized(new { message = "Không xác định được danh tính người dùng." });
            }

            var completedOrdersCount = await _context.Orders.CountAsync(o => o.UserId == user.Id && o.Status == "Completed");
            var hasOrders = await _context.Orders.AnyAsync(o => o.UserId == user.Id && o.Status != "Cancelled");
            var isUnder15Days = (DateTime.UtcNow - user.CreatedAt).TotalDays < 15;
            
            user.CompletedOrdersCount = completedOrdersCount;
            if (completedOrdersCount >= 10)
            {
                user.CustomerType = "Khách hàng thân thiết";
            }
            else if (isUnder15Days || !hasOrders)
            {
                user.CustomerType = "Mới";
            }
            else
            {
                user.CustomerType = "Khách hàng";
            }

            return user;
        }

        // GET: api/Users/5
        [HttpGet("{id:int}")]
        public async Task<ActionResult<User>> GetUser(int id)
        {
            var user = await _context.Users.Include(u => u.Role).FirstOrDefaultAsync(u => u.Id == id);

            if (user == null)
            {
                return NotFound();
            }

            return user;
        }

        // PUT: api/Users/5
        // To protect from overposting attacks, see https://go.microsoft.com/fwlink/?linkid=2123754
        [HttpPut("{id:int}")]
        public async Task<IActionResult> PutUser(int id, User user)
        {
            if (id != user.Id)
            {
                return BadRequest();
            }

            _context.Entry(user).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!UserExists(id))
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

        // POST: api/Users
        // To protect from overposting attacks, see https://go.microsoft.com/fwlink/?linkid=2123754
        [HttpPost]
        public async Task<ActionResult<User>> PostUser(User user)
        {
            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return CreatedAtAction("GetUser", new { id = user.Id }, user);
        }

        // DELETE: api/Users/5
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
            {
                return NotFound();
            }

            user.IsDeleted = true;
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // PUT: api/Users/5/restore
        [HttpPut("{id:int}/restore")]
        public async Task<IActionResult> RestoreUser(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
            {
                return NotFound();
            }

            user.IsDeleted = false;
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/Users/5/force
        [HttpDelete("{id:int}/force")]
        public async Task<IActionResult> ForceDeleteUser(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
            {
                return NotFound();
            }

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool UserExists(int id)
        {
            return _context.Users.Any(e => e.Id == id);
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            var user = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => (u.Username == request.Username || u.Email == request.Username) && u.Password == request.Password && !u.IsDeleted);

            if (user == null)
            {
                return Unauthorized(new { message = "Sai tài khoản hoặc mật khẩu, hoặc tài khoản đã bị khóa!" });
            }

            var token = GenerateJwtToken(user);

            var completedOrdersCount = await _context.Orders.CountAsync(o => o.UserId == user.Id && o.Status == "Completed");
            var hasOrders = await _context.Orders.AnyAsync(o => o.UserId == user.Id && o.Status != "Cancelled");
            var isUnder15Days = (DateTime.UtcNow - user.CreatedAt).TotalDays < 15;

            var customerType = "Mới";
            if (completedOrdersCount >= 10) customerType = "Khách hàng thân thiết";
            else if (!isUnder15Days && hasOrders) customerType = "Khách hàng";

            return Ok(new
            {
                token = token,
                user = new
                {
                    id = user.Id,
                    username = user.Username,
                    fullName = user.FullName,
                    email = user.Email,
                    role = user.Role?.Name,
                    createdAt = user.CreatedAt,
                    completedOrdersCount = completedOrdersCount,
                    customerType = customerType
                }
            });
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] User request)
        {
            if (await _context.Users.AnyAsync(u => u.Username == request.Username))
            {
                return BadRequest(new { message = "Tài khoản này đã tồn tại!" });
            }

            if (request.RoleId <= 0)
            {
                var userRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == "User");
                if (userRole != null)
                {
                    request.RoleId = userRole.Id;
                }
            }

            _context.Users.Add(request);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Đăng ký thành công!" });
        }

        [Microsoft.AspNetCore.Authorization.Authorize]
        [HttpPut("update-profile")]
        public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileRequest request)
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value 
                            ?? User.FindFirst("nameid")?.Value;

            User user = null;

            if (!string.IsNullOrEmpty(userIdStr) && int.TryParse(userIdStr, out int userId))
            {
                user = await _context.Users.Include(u => u.Role).FirstOrDefaultAsync(u => u.Id == userId);
            }

            if (user == null || user.IsDeleted)
            {
                return NotFound(new { message = "Không tìm thấy người dùng." });
            }

            if (!string.IsNullOrEmpty(request.FullName)) user.FullName = request.FullName;
            if (!string.IsNullOrEmpty(request.Email)) user.Email = request.Email;
            if (!string.IsNullOrEmpty(request.PhoneNumber)) user.PhoneNumber = request.PhoneNumber;
            if (!string.IsNullOrEmpty(request.Address)) user.Address = request.Address;
            if (!string.IsNullOrEmpty(request.Gender)) user.Gender = request.Gender;
            if (request.Birthday.HasValue) user.Birthday = request.Birthday;
            if (!string.IsNullOrEmpty(request.AvatarUrl)) user.AvatarUrl = request.AvatarUrl;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Cập nhật hồ sơ thành công!",
                user = new
                {
                    id = user.Id,
                    username = user.Username,
                    fullName = user.FullName,
                    email = user.Email,
                    role = user.Role?.Name
                }
            });
        }

        [Microsoft.AspNetCore.Authorization.Authorize]
        [HttpPut("change-password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            User user = null;

            if (!string.IsNullOrEmpty(userIdStr) && int.TryParse(userIdStr, out int userId))
            {
                user = await _context.Users.FindAsync(userId);
            }

            if (user == null || user.IsDeleted)
            {
                return Unauthorized(new { message = "Không xác định được danh tính người dùng." });
            }

            if (user.Password != request.CurrentPassword)
            {
                return StatusCode(422, new { message = "Mật khẩu hiện tại không đúng." });
            }

            if (request.NewPassword != request.NewPasswordConfirmation)
            {
                return StatusCode(422, new { message = "Xác nhận mật khẩu không khớp." });
            }

            user.Password = request.NewPassword;
            await _context.SaveChangesAsync();

            return Ok(new { status = true, message = "Đổi mật khẩu thành công!" });
        }

        private string GenerateJwtToken(User user)
        {
            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"] ?? "ThisIsMySuperSecretKeyForJwtAuthenticationWhichShouldBeLongEnough!"));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Username),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.Username),
                new Claim(ClaimTypes.Role, user.Role?.Name ?? "User")
            };

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddDays(7),
                signingCredentials: credentials);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        // 🧠 OTP Cache cho Khôi phục mật khẩu
        private static readonly Dictionary<string, (string Otp, DateTime ExpiresAt)> _otpCache = new();

        public class ForgotPasswordRequest
        {
            public string? Email { get; set; }
        }

        public class ResetPasswordRequest
        {
            public string? Email { get; set; }
            public string? Otp { get; set; }
            public string? NewPassword { get; set; }
            public string? NewPasswordConfirmation { get; set; }
        }

        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest request)
        {
            if (string.IsNullOrEmpty(request.Email))
            {
                return BadRequest(new { message = "Email không được để trống." });
            }

            var emailNormalized = request.Email.Trim().ToLower();
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == emailNormalized && !u.IsDeleted);
            if (user == null)
            {
                return NotFound(new { message = "Email này không tồn tại trong hệ thống." });
            }

            var otp = new Random().Next(100000, 999999).ToString();
            _otpCache[emailNormalized] = (otp, DateTime.UtcNow.AddMinutes(5)); 
            
            string emailBody = $@"
<div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;'>
    <h2 style='color:#000;'>Mã OTP khôi phục mật khẩu</h2>
    <p>{otp}</p>
    <p>Hạn sử dụng 5 phút.</p>
</div>";

            await _emailService.SendEmailAsync(request.Email, "[Trapstar] Mã OTP khôi phục mật khẩu của bạn", emailBody);

            return Ok(new { message = "Mã OTP đã gửi tới email.", testOtp = otp });
        }

        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest request)
        {
            if (string.IsNullOrEmpty(request.Email) || string.IsNullOrEmpty(request.Otp) || string.IsNullOrEmpty(request.NewPassword) || string.IsNullOrEmpty(request.NewPasswordConfirmation))
            {
                return BadRequest(new { message = "Vui lòng nhập đầy đủ các trường thông tin." });
            }

            if (request.NewPassword != request.NewPasswordConfirmation)
            {
                return StatusCode(422, new { message = "Xác nhận mật khẩu mới không khớp." });
            }

            var emailNormalized = request.Email.Trim().ToLower();

            if (!_otpCache.TryGetValue(emailNormalized, out var otpData))
            {
                return BadRequest(new { message = "Mã OTP không hợp lệ hoặc đã hết hạn." });
            }

            if (otpData.Otp != request.Otp)
            {
                return BadRequest(new { message = "Mã OTP không chính xác." });
            }

            if (otpData.ExpiresAt < DateTime.UtcNow)
            {
                _otpCache.Remove(emailNormalized);
                return BadRequest(new { message = "Mã OTP đã hết hạn." });
            }

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == emailNormalized && !u.IsDeleted);
            if (user == null)
            {
                return NotFound(new { message = "Không tìm thấy tài khoản tương ứng." });
            }

            user.Password = request.NewPassword;
            await _context.SaveChangesAsync();

            _otpCache.Remove(emailNormalized);

            return Ok(new { message = "Khôi phục mật khẩu thành công. Vui lòng đăng nhập lại!" });
        }
    }
}
