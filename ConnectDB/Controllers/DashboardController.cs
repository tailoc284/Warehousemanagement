using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ConnectDB.Data;
using ConnectDB.Models;
using ClosedXML.Excel;

namespace ConnectDB.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DashboardController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DashboardController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("stats")]
        public async Task<IActionResult> GetStats([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
        {
            var ordersQuery = _context.Orders.Where(o => !o.IsDeleted);
            if (startDate.HasValue)
                ordersQuery = ordersQuery.Where(o => o.OrderDate >= startDate.Value);
            if (endDate.HasValue)
                ordersQuery = ordersQuery.Where(o => o.OrderDate <= endDate.Value);

            var totalRevenue = await ordersQuery.Where(o => o.PaymentStatus == "Paid").SumAsync(o => o.TotalAmount);
            var totalOrders = await ordersQuery.CountAsync();
            var totalProducts = await _context.Products.CountAsync(o => !o.IsDeleted);
            var totalUsers = await _context.Users.CountAsync(o => !o.IsDeleted);

            var revenueChart = new List<object>();
            
            if (startDate.HasValue && endDate.HasValue && (endDate.Value - startDate.Value).TotalDays <= 31)
            {
                var days = (endDate.Value - startDate.Value).Days;
                for (int i = 0; i <= days; i++)
                {
                    var date = startDate.Value.AddDays(i);
                    var dayRevenue = await ordersQuery
                        .Where(o => o.PaymentStatus == "Paid" && o.OrderDate.Date == date.Date)
                        .SumAsync(o => o.TotalAmount);
                    revenueChart.Add(new { Date = date.ToString("dd/MM"), Revenue = dayRevenue });
                }
            }
            else
            {
                // Default: Revenue of last 7 days
                var last7Days = Enumerable.Range(0, 7).Select(i => DateTime.Today.AddDays(-i)).Reverse().ToList();
                foreach (var date in last7Days)
                {
                    var dayRevenue = await _context.Orders
                        .Where(o => !o.IsDeleted && o.PaymentStatus == "Paid" && o.OrderDate.Date == date.Date)
                        .SumAsync(o => o.TotalAmount);
                    revenueChart.Add(new { Date = date.ToString("dd/MM"), Revenue = dayRevenue });
                }
            }

            // Recent Orders
            var recentOrders = await ordersQuery
                .Include(o => o.User)
                .OrderByDescending(o => o.OrderDate)
                .Take(5)
                .Select(o => new {
                    o.Id,
                    Customer = o.User.FullName ?? o.User.Username,
                    o.TotalAmount,
                    o.Status,
                    o.OrderDate
                })
                .ToListAsync();

            // Low Stock
            var lowStock = await _context.ProductVariants
                .Include(v => v.Product)
                .Include(v => v.AttributeSize)
                .Include(v => v.AttributeColor)
                .Where(v => v.TotalStock < 10)
                .Select(v => new {
                    ProductName = v.Product.Name,
                    Size = v.AttributeSize != null ? v.AttributeSize.Name : "N/A",
                    Color = v.AttributeColor != null ? v.AttributeColor.Name : "N/A",
                    v.TotalStock
                })
                .ToListAsync();

            // Top 5 Selling Products
            var topSellingProducts = await _context.OrderDetails
                .Include(od => od.Order)
                .Include(od => od.ProductVariant).ThenInclude(v => v.Product)
                .Where(od => !od.Order.IsDeleted && od.Order.PaymentStatus == "Paid" 
                             && (!startDate.HasValue || od.Order.OrderDate >= startDate.Value)
                             && (!endDate.HasValue || od.Order.OrderDate <= endDate.Value))
                .GroupBy(od => new { od.ProductVariant.ProductId, od.ProductVariant.Product.Name })
                .Select(g => new {
                    ProductId = g.Key.ProductId,
                    ProductName = g.Key.Name,
                    TotalQuantitySold = g.Sum(od => od.Quantity),
                    TotalRevenue = g.Sum(od => od.UnitPrice * od.Quantity)
                })
                .OrderByDescending(g => g.TotalQuantitySold)
                .Take(5)
                .ToListAsync();

            return Ok(new
            {
                TotalRevenue = totalRevenue,
                TotalOrders = totalOrders,
                TotalProducts = totalProducts,
                TotalUsers = totalUsers,
                RevenueChart = revenueChart,
                RecentOrders = recentOrders,
                LowStockAlert = lowStock,
                TopSellingProducts = topSellingProducts
            });
        }

        [HttpGet("export")]
        public async Task<IActionResult> ExportExcel([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
        {
            var ordersQuery = _context.Orders.Where(o => !o.IsDeleted);
            if (startDate.HasValue)
                ordersQuery = ordersQuery.Where(o => o.OrderDate >= startDate.Value);
            if (endDate.HasValue)
                ordersQuery = ordersQuery.Where(o => o.OrderDate <= endDate.Value);

            var totalRevenue = await ordersQuery.Where(o => o.PaymentStatus == "Paid").SumAsync(o => o.TotalAmount);
            var totalOrders = await ordersQuery.CountAsync();
            var totalProducts = await _context.Products.CountAsync(o => !o.IsDeleted);
            var totalUsers = await _context.Users.CountAsync(o => !o.IsDeleted);

            var lowStock = await _context.ProductVariants
                .Include(v => v.Product)
                .Where(v => v.TotalStock < 10)
                .ToListAsync();

            var topSellingProducts = await _context.OrderDetails
                .Include(od => od.Order)
                .Include(od => od.ProductVariant).ThenInclude(v => v.Product)
                .Where(od => !od.Order.IsDeleted && od.Order.PaymentStatus == "Paid"
                             && (!startDate.HasValue || od.Order.OrderDate >= startDate.Value)
                             && (!endDate.HasValue || od.Order.OrderDate <= endDate.Value))
                .GroupBy(od => new { od.ProductVariant.ProductId, od.ProductVariant.Product.Name })
                .Select(g => new {
                    ProductName = g.Key.Name,
                    TotalQuantitySold = g.Sum(od => od.Quantity),
                    TotalRevenue = g.Sum(od => od.UnitPrice * od.Quantity)
                })
                .OrderByDescending(g => g.TotalQuantitySold)
                .Take(10)
                .ToListAsync();

            using (var workbook = new XLWorkbook())
            {
                // Sheet 1: Summary
                var summarySheet = workbook.Worksheets.Add("Summary");
                summarySheet.Cell(1, 1).Value = "Dashboard Summary Report";
                summarySheet.Cell(1, 1).Style.Font.Bold = true;
                summarySheet.Cell(1, 1).Style.Font.FontSize = 16;

                summarySheet.Cell(3, 1).Value = "Metric";
                summarySheet.Cell(3, 2).Value = "Value";
                summarySheet.Range(3, 1, 3, 2).Style.Font.Bold = true;
                summarySheet.Range(3, 1, 3, 2).Style.Fill.BackgroundColor = XLColor.LightGray;

                summarySheet.Cell(4, 1).Value = "Total Revenue";
                summarySheet.Cell(4, 2).Value = totalRevenue;
                summarySheet.Cell(4, 2).Style.NumberFormat.Format = "$#,##0.00";

                summarySheet.Cell(5, 1).Value = "Total Orders";
                summarySheet.Cell(5, 2).Value = totalOrders;

                summarySheet.Cell(6, 1).Value = "Total Products";
                summarySheet.Cell(6, 2).Value = totalProducts;

                summarySheet.Cell(7, 1).Value = "Total Users";
                summarySheet.Cell(7, 2).Value = totalUsers;

                summarySheet.Columns().AdjustToContents();

                // Sheet 2: Top Selling Products
                var topSellingSheet = workbook.Worksheets.Add("Top Selling Products");
                topSellingSheet.Cell(1, 1).Value = "Product Name";
                topSellingSheet.Cell(1, 2).Value = "Quantity Sold";
                topSellingSheet.Cell(1, 3).Value = "Total Revenue";
                topSellingSheet.Range(1, 1, 1, 3).Style.Font.Bold = true;
                topSellingSheet.Range(1, 1, 1, 3).Style.Fill.BackgroundColor = XLColor.LightGray;

                int row = 2;
                foreach (var item in topSellingProducts)
                {
                    topSellingSheet.Cell(row, 1).Value = item.ProductName;
                    topSellingSheet.Cell(row, 2).Value = item.TotalQuantitySold;
                    topSellingSheet.Cell(row, 3).Value = item.TotalRevenue;
                    topSellingSheet.Cell(row, 3).Style.NumberFormat.Format = "$#,##0.00";
                    row++;
                }
                topSellingSheet.Columns().AdjustToContents();

                // Sheet 3: Low Stock Alerts
                var lowStockSheet = workbook.Worksheets.Add("Low Stock Alerts");
                lowStockSheet.Cell(1, 1).Value = "Product Name";
                lowStockSheet.Cell(1, 2).Value = "Current Stock";
                lowStockSheet.Range(1, 1, 1, 2).Style.Font.Bold = true;
                lowStockSheet.Range(1, 1, 1, 2).Style.Fill.BackgroundColor = XLColor.Red;
                lowStockSheet.Range(1, 1, 1, 2).Style.Font.FontColor = XLColor.White;

                row = 2;
                foreach (var item in lowStock)
                {
                    lowStockSheet.Cell(row, 1).Value = item.Product?.Name ?? "Unknown";
                    lowStockSheet.Cell(row, 2).Value = item.TotalStock;
                    row++;
                }
                lowStockSheet.Columns().AdjustToContents();

                using (var stream = new MemoryStream())
                {
                    workbook.SaveAs(stream);
                    var content = stream.ToArray();
                    return File(content, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Dashboard_Report.xlsx");
                }
            }
        }
    }
}
