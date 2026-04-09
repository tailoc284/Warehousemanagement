using ConnectDB.Data;
using ConnectDB.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ConnectDB.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductVariantsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ProductVariantsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ProductVariant>>> GetProductVariants()
        {
            return await _context.ProductVariants
                .Include(v => v.Product)
                .Include(v => v.AttributeColor)
                .Include(v => v.AttributeSize)
                .Where(v => !v.IsDeleted)
                .ToListAsync();
        }

        [HttpGet("trash")]
        public async Task<ActionResult<IEnumerable<ProductVariant>>> GetTrash()
        {
            return await _context.ProductVariants
                .Include(v => v.Product)
                .Include(v => v.AttributeColor)
                .Include(v => v.AttributeSize)
                .Where(v => v.IsDeleted)
                .ToListAsync();
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<ProductVariant>> GetProductVariant(int id)
        {
            var variant = await _context.ProductVariants
                .Include(v => v.Product)
                .Include(v => v.AttributeColor)
                .Include(v => v.AttributeSize)
                .FirstOrDefaultAsync(v => v.Id == id);
            
            if (variant == null) return NotFound();
            return variant;
        }

        [HttpPost]
        public async Task<ActionResult<ProductVariant>> PostProductVariant(ProductVariant variant)
        {
            _context.ProductVariants.Add(variant);
            await _context.SaveChangesAsync();
            return CreatedAtAction("GetProductVariant", new { id = variant.Id }, variant);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> PutProductVariant(int id, ProductVariant variant)
        {
            if (id != variant.Id) return BadRequest();
            _context.Entry(variant).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteProductVariant(int id)
        {
            var variant = await _context.ProductVariants.FindAsync(id);
            if (variant == null) return NotFound();
            
            variant.IsDeleted = true;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpPut("{id:int}/restore")]
        public async Task<IActionResult> RestoreProductVariant(int id)
        {
            var variant = await _context.ProductVariants.FindAsync(id);
            if (variant == null) return NotFound();
            
            variant.IsDeleted = false;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id:int}/force")]
        public async Task<IActionResult> ForceDeleteProductVariant(int id)
        {
            var variant = await _context.ProductVariants.FindAsync(id);
            if (variant == null) return NotFound();
            
            _context.ProductVariants.Remove(variant);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
