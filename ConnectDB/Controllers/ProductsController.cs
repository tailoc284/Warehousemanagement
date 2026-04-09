using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ConnectDB.Data;
using ConnectDB.Models;
using ClosedXML.Excel;

namespace ConnectDB.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IMemoryCache _cache;
        private const string ProductsCacheKey = "ProductsList";

        public ProductsController(AppDbContext context, IMemoryCache cache)
        {
            _context = context;
            _cache = cache;
        }

        private string GetProductCacheVersion()
        {
            return _cache.GetOrCreate("ProductCacheVersion", entry => 
            {
                entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromDays(1);
                return Guid.NewGuid().ToString();
            }) ?? Guid.NewGuid().ToString();
        }

        private void InvalidateProductsCache()
        {
            _cache.Set("ProductCacheVersion", Guid.NewGuid().ToString());
        }

        // GET: api/Products
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Product>>> GetProducts(
            [FromQuery] string? category = null,
            [FromQuery] string? size = null,
            [FromQuery] string? color = null,
            [FromQuery] decimal? minPrice = null,
            [FromQuery] decimal? maxPrice = null,
            [FromQuery] string? keyword = null,
            [FromQuery] string? sort = "newest",
            [FromQuery] int page = 1, 
            [FromQuery] int pageSize = 12)
        {
            if (page < 1) page = 1;
            if (pageSize < 1) pageSize = 12;

            var version = GetProductCacheVersion();
            var cacheKey = $"Products_{category}_{size}_{color}_{minPrice}_{maxPrice}_{keyword}_{sort}_{page}_{pageSize}_{version}";
            
            if (_cache.TryGetValue(cacheKey, out var cachedData))
            {
                var cachedResult = (dynamic)cachedData;
                Response.Headers.Add("X-Total-Count", cachedResult.TotalCount);
                Response.Headers.Add("X-Total-Pages", cachedResult.TotalPages);
                return Ok(cachedResult.Products);
            }

            var query = _context.Products
                .Include(p => p.Category)
                .Include(p => p.ProductImages)
                .Include(p => p.ProductVariants)
                .Where(p => !p.IsDeleted)
                .AsNoTracking();

            // 1. Filtering
            if (!string.IsNullOrEmpty(category))
            {
                query = query.Where(p => p.Category.Name == category || p.CategoryId.ToString() == category);
            }

            if (!string.IsNullOrEmpty(keyword))
            {
                query = query.Where(p => p.Name.Contains(keyword));
            }

            if (minPrice.HasValue)
            {
                query = query.Where(p => p.Price >= minPrice.Value);
            }

            if (maxPrice.HasValue && maxPrice.Value > 0)
            {
                query = query.Where(p => p.Price <= maxPrice.Value);
            }

            if (!string.IsNullOrEmpty(size) || !string.IsNullOrEmpty(color))
            {
                query = query.Where(p => p.ProductVariants.Any(v => 
                    (string.IsNullOrEmpty(size) || v.AttributeSize.Name == size) &&
                    (string.IsNullOrEmpty(color) || v.AttributeColor.Name == color)
                ));
            }

            // 2. Sorting
            query = sort switch
            {
                "price-asc" => query.OrderBy(p => p.Price),
                "price-desc" => query.OrderByDescending(p => p.Price),
                "newest" => query.OrderByDescending(p => p.Id),
                _ => query.OrderBy(p => p.Name)
            };

            // 3. Execution
            var totalItems = await query.CountAsync();
            var products = await query
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            var totalPages = Math.Ceiling((double)totalItems / pageSize).ToString();
            
            Response.Headers.Add("X-Total-Count", totalItems.ToString());
            Response.Headers.Add("X-Total-Pages", totalPages);

            var cacheOptions = new MemoryCacheEntryOptions()
                .SetAbsoluteExpiration(TimeSpan.FromMinutes(5));
                
            _cache.Set(cacheKey, new { Products = products, TotalCount = totalItems.ToString(), TotalPages = totalPages }, cacheOptions);

            return Ok(products);
        }

        // GET: api/Products/trash
        [HttpGet("trash")]
        public async Task<ActionResult<IEnumerable<Product>>> GetTrash()
        {
            return await _context.Products.Include(p => p.Category).Include(p => p.Supplier).Include(p => p.ProductImages).Where(p => p.IsDeleted).ToListAsync();
        }

        // GET: api/Products/export
        [HttpGet("export")]
        public async Task<IActionResult> ExportToExcel()
        {
            var products = await _context.Products
                .Include(p => p.Category)
                .Include(p => p.Supplier)
                .Where(p => !p.IsDeleted)
                .ToListAsync();

            using (var workbook = new XLWorkbook())
            {
                var worksheet = workbook.Worksheets.Add("Products");
                var currentRow = 1;

                // Header
                worksheet.Cell(currentRow, 1).Value = "ID";
                worksheet.Cell(currentRow, 2).Value = "Name";
                worksheet.Cell(currentRow, 3).Value = "SKU";
                worksheet.Cell(currentRow, 4).Value = "Category";
                worksheet.Cell(currentRow, 5).Value = "Supplier";
                worksheet.Cell(currentRow, 6).Value = "Price";
                worksheet.Cell(currentRow, 7).Value = "Discount Price";
                worksheet.Cell(currentRow, 8).Value = "Created At";

                // Format Header
                worksheet.Range(1, 1, 1, 8).Style.Font.Bold = true;
                worksheet.Range(1, 1, 1, 8).Style.Fill.BackgroundColor = XLColor.LightGray;

                // Body
                foreach (var product in products)
                {
                    currentRow++;
                    worksheet.Cell(currentRow, 1).Value = product.Id;
                    worksheet.Cell(currentRow, 2).Value = product.Name;
                    worksheet.Cell(currentRow, 3).Value = product.SKU;
                    worksheet.Cell(currentRow, 4).Value = product.Category?.Name ?? "N/A";
                    worksheet.Cell(currentRow, 5).Value = product.Supplier?.Name ?? "N/A";
                    worksheet.Cell(currentRow, 6).Value = product.Price;
                    worksheet.Cell(currentRow, 7).Value = product.DiscountPrice?.ToString() ?? "0";
                    worksheet.Cell(currentRow, 8).Value = product.CreatedAt.ToString("dd/MM/yyyy HH:mm");
                }

                worksheet.Columns().AdjustToContents();

                using (var stream = new MemoryStream())
                {
                    workbook.SaveAs(stream);
                    var content = stream.ToArray();
                    return File(content, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Products_Export.xlsx");
                }
            }
        }

        // GET: api/Products/5
        [HttpGet("{id:int}")]
        public async Task<ActionResult<Product>> GetProduct(int id)
        {
            var cacheKey = $"Product_{id}";
            if (_cache.TryGetValue(cacheKey, out Product cachedProduct))
            {
                return cachedProduct;
            }

            var product = await _context.Products
                .Include(p => p.Category)
                .Include(p => p.Supplier)
                .Include(p => p.ProductImages)
                .Include(p => p.ProductVariants)
                    .ThenInclude(v => v.AttributeColor)
                .Include(p => p.ProductVariants)
                    .ThenInclude(v => v.AttributeSize)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (product == null)
            {
                return NotFound();
            }

            var cacheOptions = new MemoryCacheEntryOptions().SetAbsoluteExpiration(TimeSpan.FromMinutes(10));
            _cache.Set(cacheKey, product, cacheOptions);

            return product;
        }

        // GET: api/Products/5/related
        [HttpGet("{id:int}/related")]
        public async Task<ActionResult<IEnumerable<Product>>> GetRelatedProducts(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null)
            {
                return NotFound();
            }

            var related = await _context.Products
                .Where(p => p.CategoryId == product.CategoryId && p.Id != id && !p.IsDeleted)
                .Include(p => p.Category)
                .Take(4)
                .ToListAsync();

            return related;
        }

        // PUT: api/Products/5
        // To protect from overposting attacks, see https://go.microsoft.com/fwlink/?linkid=2123754
        [HttpPut("{id:int}")]
        public async Task<IActionResult> PutProduct(int id, Product product)
        {
            if (id != product.Id)
            {
                return BadRequest();
            }

            _context.Entry(product).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
                _cache.Remove($"Product_{id}");
                InvalidateProductsCache();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!ProductExists(id))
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

        // POST: api/Products
        // To protect from overposting attacks, see https://go.microsoft.com/fwlink/?linkid=2123754
        [HttpPost]
        public async Task<ActionResult<Product>> PostProduct(Product product)
        {
            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            InvalidateProductsCache();

            return CreatedAtAction("GetProduct", new { id = product.Id }, product);
        }

        // DELETE: api/Products/5
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null)
            {
                return NotFound();
            }

            product.IsDeleted = true;
            await _context.SaveChangesAsync();

            _cache.Remove($"Product_{id}");
            InvalidateProductsCache();

            return NoContent();
        }

        // PUT: api/Products/5/restore
        [HttpPut("{id:int}/restore")]
        public async Task<IActionResult> RestoreProduct(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null)
            {
                return NotFound();
            }

            product.IsDeleted = false;
            await _context.SaveChangesAsync();

            _cache.Remove($"Product_{id}");
            InvalidateProductsCache();

            return NoContent();
        }

        // DELETE: api/Products/5/force
        [HttpDelete("{id:int}/force")]
        public async Task<IActionResult> ForceDeleteProduct(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null)
            {
                return NotFound();
            }

            _context.Products.Remove(product);
            await _context.SaveChangesAsync();

            _cache.Remove($"Product_{id}");
            InvalidateProductsCache();

            return NoContent();
        }

        private bool ProductExists(int id)
        {
            return _context.Products.Any(e => e.Id == id);
        }
    }
}
