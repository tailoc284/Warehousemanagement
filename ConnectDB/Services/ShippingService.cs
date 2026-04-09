using System.Threading.Tasks;
using ConnectDB.Models;
using ConnectDB.Data;

namespace ConnectDB.Services
{
    public interface IShippingService
    {
        /// <summary>
        /// Calculate shipping fee for a given order based on its zone.
        /// </summary>
        /// <param name="order">The order (must have ShippingZoneId populated).</param>
        /// <returns>Calculated shipping fee.</returns>
        Task<decimal> CalculateShippingFeeAsync(Order order);
    }

    public class ShippingService : IShippingService
    {
        private readonly AppDbContext _context;
        public ShippingService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<decimal> CalculateShippingFeeAsync(Order order)
        {
            if (order.ShippingZoneId == null)
                return 0m; // No zone -> free shipping or fallback

            var zone = await _context.ShippingZones.FindAsync(order.ShippingZoneId.Value);
            if (zone == null)
                return 0m;

            // Basic formula: BaseCost + CostPerKm * DistanceKm
            var fee = zone.BaseCost + (decimal)zone.CostPerKm * (decimal)zone.DistanceKm;

            // Apply optional max cap
            if (zone.MaxCost.HasValue && fee > zone.MaxCost.Value)
                fee = zone.MaxCost.Value;

            return fee;
        }
    }
}
