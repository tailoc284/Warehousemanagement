using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ConnectDB.Data;
using ConnectDB.Models;

namespace ConnectDB.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ShippingZonesController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ShippingZonesController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/ShippingZones
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ShippingZone>>> GetShippingZones()
        {
            return await _context.ShippingZones.ToListAsync();
        }

        // POST: api/ShippingZones/seed
        [HttpPost("seed")]
        public async Task<IActionResult> SeedHcmDistricts()
        {
            if (await _context.ShippingZones.AnyAsync())
            {
                return Ok(new { message = "Data already seeded" });
            }

            var zones = new List<ShippingZone>
            {
                // Nội thành
                new ShippingZone { Name = "Quận 1", BaseCost = 15000, CostPerKm = 0, DistanceKm = 0 },
                new ShippingZone { Name = "Quận 3", BaseCost = 15000, CostPerKm = 0, DistanceKm = 0 },
                new ShippingZone { Name = "Quận 4", BaseCost = 15000, CostPerKm = 0, DistanceKm = 0 },
                new ShippingZone { Name = "Quận 5", BaseCost = 15000, CostPerKm = 0, DistanceKm = 0 },
                new ShippingZone { Name = "Quận 10", BaseCost = 15000, CostPerKm = 0, DistanceKm = 0 },
                new ShippingZone { Name = "Quận 11", BaseCost = 15000, CostPerKm = 0, DistanceKm = 0 },
                new ShippingZone { Name = "Quận Phú Nhuận", BaseCost = 15000, CostPerKm = 0, DistanceKm = 0 },
                new ShippingZone { Name = "Quận Bình Thạnh", BaseCost = 15000, CostPerKm = 0, DistanceKm = 0 },
                new ShippingZone { Name = "Quận Gò Vấp", BaseCost = 15000, CostPerKm = 0, DistanceKm = 0 },
                new ShippingZone { Name = "Quận Tân Bình", BaseCost = 15000, CostPerKm = 0, DistanceKm = 0 },

                // Ngoại thành
                new ShippingZone { Name = "Quận 7", BaseCost = 25000, CostPerKm = 0, DistanceKm = 0 },
                new ShippingZone { Name = "Quận 8", BaseCost = 25000, CostPerKm = 0, DistanceKm = 0 },
                new ShippingZone { Name = "Quận 12", BaseCost = 25000, CostPerKm = 0, DistanceKm = 0 },
                new ShippingZone { Name = "Quận Tân Phú", BaseCost = 25000, CostPerKm = 0, DistanceKm = 0 },
                new ShippingZone { Name = "Quận Bình Tân", BaseCost = 25000, CostPerKm = 0, DistanceKm = 0 },
                new ShippingZone { Name = "Thành phố Thủ Đức", BaseCost = 25000, CostPerKm = 0, DistanceKm = 0 },

                // Huyện xa
                new ShippingZone { Name = "Huyện Bình Chánh", BaseCost = 35000, CostPerKm = 0, DistanceKm = 0 },
                new ShippingZone { Name = "Huyện Hóc Môn", BaseCost = 35000, CostPerKm = 0, DistanceKm = 0 },
                new ShippingZone { Name = "Huyện Củ Chi", BaseCost = 35000, CostPerKm = 0, DistanceKm = 0 },
                new ShippingZone { Name = "Huyện Nhà Bè", BaseCost = 35000, CostPerKm = 0, DistanceKm = 0 },
                new ShippingZone { Name = "Huyện Cần Giờ", BaseCost = 45000, CostPerKm = 0, DistanceKm = 0 },

                // Tỉnh thành khác
                new ShippingZone { Name = "Tỉnh / Thành khác", BaseCost = 40000, CostPerKm = 0, DistanceKm = 0 }
            };

            _context.ShippingZones.AddRange(zones);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Seeded successfully", zones });
        }
    }
}
