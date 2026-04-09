using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ConnectDB.Data;
using ConnectDB.Models;

namespace ConnectDB.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AttributeColorsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AttributeColorsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<AttributeColor>>> GetAttributeColors()
        {
            return await _context.AttributeColors.Where(c => !c.IsDeleted).OrderBy(c => c.Name).ToListAsync();
        }

        [HttpGet("trash")]
        public async Task<ActionResult<IEnumerable<AttributeColor>>> GetTrash()
        {
            return await _context.AttributeColors.Where(c => c.IsDeleted).ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<AttributeColor>> GetAttributeColor(int id)
        {
            var attributeColor = await _context.AttributeColors.FindAsync(id);
            if (attributeColor == null) return NotFound();
            return attributeColor;
        }

        [HttpPost]
        public async Task<ActionResult<AttributeColor>> PostAttributeColor(AttributeColor attributeColor)
        {
            _context.AttributeColors.Add(attributeColor);
            await _context.SaveChangesAsync();
            return CreatedAtAction("GetAttributeColor", new { id = attributeColor.Id }, attributeColor);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> PutAttributeColor(int id, AttributeColor attributeColor)
        {
            if (id != attributeColor.Id) return BadRequest();
            _context.Entry(attributeColor).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAttributeColor(int id)
        {
            var attributeColor = await _context.AttributeColors.FindAsync(id);
            if (attributeColor == null) return NotFound();
            attributeColor.IsDeleted = true;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpPut("{id}/restore")]
        public async Task<IActionResult> RestoreAttributeColor(int id)
        {
            var attributeColor = await _context.AttributeColors.FindAsync(id);
            if (attributeColor == null) return NotFound();
            attributeColor.IsDeleted = false;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}/force")]
        public async Task<IActionResult> ForceDeleteAttributeColor(int id)
        {
            var attributeColor = await _context.AttributeColors.FindAsync(id);
            if (attributeColor == null) return NotFound();
            _context.AttributeColors.Remove(attributeColor);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
