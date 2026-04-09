using System.Threading.Tasks;
using Xunit;
using ConnectDB.Services;
using ConnectDB.Models;
using ConnectDB.Data;
using Microsoft.EntityFrameworkCore;
using System.Linq;

namespace ConnectDB.Tests
{
    public class ShippingServiceTests
    {
        private AppDbContext GetDbContext()
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(databaseName: "ShippingTestDb")
                .Options;
            
            var context = new AppDbContext(options);
            return context;
        }

        [Fact]
        public async Task CalculateShippingFeeAsync_ReturnsZero_WhenNoZoneId()
        {
            // Arrange
            using var context = GetDbContext();
            var service = new ShippingService(context);
            var order = new Order { ShippingZoneId = null };

            // Act
            var fee = await service.CalculateShippingFeeAsync(order);

            // Assert
            Assert.Equal(0m, fee);
        }

        [Fact]
        public async Task CalculateShippingFeeAsync_CalculatesCorrectly()
        {
            // Arrange
            using var context = GetDbContext();
            var zone = new ShippingZone { Id = 1, Name = "TestZone", BaseCost = 10000, CostPerKm = 5000, DistanceKm = 2, MaxCost = null };
            context.ShippingZones.Add(zone);
            await context.SaveChangesAsync();

            var service = new ShippingService(context);
            var order = new Order { ShippingZoneId = 1 };

            // Act
            var fee = await service.CalculateShippingFeeAsync(order);

            // Assert
            // BaseCost (10000) + CostPerKm (5000) * DistanceKm (2) = 20000
            Assert.Equal(20000m, fee);
        }

        [Fact]
        public async Task CalculateShippingFeeAsync_CapsAtMaxCost()
        {
            // Arrange
            using var context = GetDbContext();
            var zone = new ShippingZone { Id = 2, Name = "TestZoneMax", BaseCost = 10000, CostPerKm = 5000, DistanceKm = 10, MaxCost = 50000 };
            context.ShippingZones.Add(zone);
            await context.SaveChangesAsync();

            var service = new ShippingService(context);
            var order = new Order { ShippingZoneId = 2 };

            // Act
            var fee = await service.CalculateShippingFeeAsync(order);

            // Assert
            // BaseCost (10000) + CostPerKm (5000) * DistanceKm (10) = 60000 -> Capped at 50000
            Assert.Equal(50000m, fee);
        }
    }
}
