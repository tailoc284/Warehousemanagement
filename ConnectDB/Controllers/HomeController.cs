using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ConnectDB.Data;
using Microsoft.Extensions.Caching.Memory;
using ConnectDB.Models;

namespace ConnectDB.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class HomeController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IMemoryCache _cache;
        private const string HomeDataCacheKey = "HomeDataCache";

        public HomeController(AppDbContext context, IMemoryCache cache)
        {
            _context = context;
            _cache = cache;
        }

        [HttpGet]
        public async Task<IActionResult> GetHomeData()
        {
            if (!_cache.TryGetValue(HomeDataCacheKey, out object homeData))
            {
                var banners = await _context.Banners.Where(b => !b.IsDeleted).ToListAsync();
                
                var productsNew = await _context.Products
                    .Include(p => p.Category)
                    .Include(p => p.ProductVariants)
                    .Where(p => !p.IsDeleted)
                    .OrderByDescending(p => p.Id)
                    .Take(8)
                    .AsNoTracking()
                    .ToListAsync();

                var productsSale = await _context.Products
                    .Include(p => p.Category)
                    .Include(p => p.ProductVariants)
                    .Where(p => !p.IsDeleted && p.DiscountPrice > 0)
                    .OrderByDescending(p => p.Id)
                    .Take(8)
                    .AsNoTracking()
                    .ToListAsync();

                var posts = await _context.BlogPosts
                    .Where(p => p.IsPublished)
                    .OrderByDescending(p => p.CreatedAt)
                    .Take(3)
                    .ToListAsync();

                homeData = new
                {
                    banners,
                    productsNew,
                    productsSale,
                    posts
                };

                var cacheEntryOptions = new MemoryCacheEntryOptions()
                    .SetSlidingExpiration(TimeSpan.FromMinutes(10));

                _cache.Set(HomeDataCacheKey, homeData, cacheEntryOptions);
            }

            return Ok(homeData);
        }
    }
}
