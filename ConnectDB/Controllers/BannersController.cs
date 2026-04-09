using ConnectDB.Data;
using ConnectDB.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace ConnectDB.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BannersController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IMemoryCache _cache;

        public BannersController(AppDbContext context, IMemoryCache cache)
        {
            _context = context;
            _cache = cache;
        }

        private void ClearHomeCache()
        {
            _cache.Remove("HomeDataCache");
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Banner>>> GetBanners()
        {
            return await _context.Banners.Where(b => !b.IsDeleted).ToListAsync();
        }

        [HttpGet("trash")]
        public async Task<ActionResult<IEnumerable<Banner>>> GetTrash()
        {
            return await _context.Banners.Where(b => b.IsDeleted).ToListAsync();
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<Banner>> GetBanner(int id)
        {
            var banner = await _context.Banners.FindAsync(id);
            if (banner == null) return NotFound();
            return banner;
        }

        [HttpPost]
        public async Task<ActionResult<Banner>> PostBanner(Banner banner)
        {
            _context.Banners.Add(banner);
            await _context.SaveChangesAsync();
            ClearHomeCache();
            return CreatedAtAction("GetBanner", new { id = banner.Id }, banner);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> PutBanner(int id, Banner banner)
        {
            if (id != banner.Id) return BadRequest();
            _context.Entry(banner).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            ClearHomeCache();
            return NoContent();
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteBanner(int id)
        {
            var banner = await _context.Banners.FindAsync(id);
            if (banner == null) return NotFound();
            banner.IsDeleted = true;
            await _context.SaveChangesAsync();
            ClearHomeCache();
            return NoContent();
        }

        [HttpPut("{id:int}/restore")]
        public async Task<IActionResult> RestoreBanner(int id)
        {
            var banner = await _context.Banners.FindAsync(id);
            if (banner == null) return NotFound();
            banner.IsDeleted = false;
            await _context.SaveChangesAsync();
            ClearHomeCache();
            return NoContent();
        }

        [HttpDelete("{id:int}/force")]
        public async Task<IActionResult> ForceDeleteBanner(int id)
        {
            var banner = await _context.Banners.FindAsync(id);
            if (banner == null) return NotFound();
            _context.Banners.Remove(banner);
            await _context.SaveChangesAsync();
            ClearHomeCache();
            return NoContent();
        }
    }
}
