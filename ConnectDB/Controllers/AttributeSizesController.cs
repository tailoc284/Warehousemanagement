using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ConnectDB.Data;
using ConnectDB.Models;

namespace ConnectDB.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AttributeSizesController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AttributeSizesController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<AttributeSize>>> GetAttributeSizes()
        {
            return await _context.AttributeSizes.Where(s => !s.IsDeleted).OrderBy(s => s.Name).ToListAsync();
        }

        [HttpGet("trash")]
        public async Task<ActionResult<IEnumerable<AttributeSize>>> GetTrash()
        {
            return await _context.AttributeSizes.Where(s => s.IsDeleted).ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<AttributeSize>> GetAttributeSize(int id)
        {
            var attributeSize = await _context.AttributeSizes.FindAsync(id);
            if (attributeSize == null) return NotFound();
            return attributeSize;
        }

        [HttpPost]
        public async Task<ActionResult<AttributeSize>> PostAttributeSize(AttributeSize attributeSize)
        {
            _context.AttributeSizes.Add(attributeSize);
            await _context.SaveChangesAsync();
            return CreatedAtAction("GetAttributeSize", new { id = attributeSize.Id }, attributeSize);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> PutAttributeSize(int id, AttributeSize attributeSize)
        {
            if (id != attributeSize.Id) return BadRequest();
            _context.Entry(attributeSize).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAttributeSize(int id)
        {
            var attributeSize = await _context.AttributeSizes.FindAsync(id);
            if (attributeSize == null) return NotFound();
            attributeSize.IsDeleted = true;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpPut("{id}/restore")]
        public async Task<IActionResult> RestoreAttributeSize(int id)
        {
            var attributeSize = await _context.AttributeSizes.FindAsync(id);
            if (attributeSize == null) return NotFound();
            attributeSize.IsDeleted = false;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}/force")]
        public async Task<IActionResult> ForceDeleteAttributeSize(int id)
        {
            var attributeSize = await _context.AttributeSizes.FindAsync(id);
            if (attributeSize == null) return NotFound();
            _context.AttributeSizes.Remove(attributeSize);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
