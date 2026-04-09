using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ConnectDB.Data;
using ConnectDB.Models;
using System.Threading.Tasks;
using System.Linq;
using System;
using ConnectDB.Services;

namespace ConnectDB.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class FlashSaleController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IRedisService _redisService;

        public FlashSaleController(AppDbContext context, IRedisService redisService = null)
        {
            _context = context;
            _redisService = redisService;
        }

        [HttpGet("active")]
        public async Task<IActionResult> GetActiveFlashSales()
        {
            var now = DateTime.Now;
            var flashSales = await _context.FlashSales
                .Include(f => f.Product)
                .Where(f => f.IsActive && f.StartTime <= now && f.EndTime >= now)
                .ToListAsync();

            return Ok(flashSales);
        }

        [HttpPost]
        public async Task<IActionResult> CreateFlashSale([FromBody] FlashSale flashSale)
        {
            if (flashSale.StartTime >= flashSale.EndTime)
            {
                return BadRequest("End time must be after start time");
            }

            var product = await _context.Products.FindAsync(flashSale.ProductId);
            if (product == null)
            {
                return NotFound("Product not found");
            }

            flashSale.IsActive = true;
            _context.FlashSales.Add(flashSale);
            await _context.SaveChangesAsync();

            // Set up Redis stock if Redis is available
            if (_redisService != null)
            {
                string redisKey = $"flashsale_stock_{flashSale.Id}";
                await _redisService.SetValueAsync(redisKey, flashSale.StockQuantity.ToString(), flashSale.EndTime - DateTime.Now);
            }

            return Ok(flashSale);
        }
    }
}
