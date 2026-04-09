using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ConnectDB.Data;
using System.Threading.Tasks;
using System.Linq;

namespace ConnectDB.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ChatController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ChatController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("sessions")]
        public async Task<IActionResult> GetSessions()
        {
            var sessions = await _context.ChatSessions
                .OrderByDescending(s => s.CreatedAt)
                .ToListAsync();
            return Ok(sessions);
        }

        [HttpGet("messages/{clientId}")]
        public async Task<IActionResult> GetMessages(string clientId)
        {
            var session = await _context.ChatSessions
                .Include(s => s.Messages)
                .FirstOrDefaultAsync(s => s.ClientId == clientId);
            
            if (session == null)
            {
                return Ok(new object[] { });
            }

            var messages = session.Messages.OrderBy(m => m.Timestamp).ToList();
            return Ok(messages);
        }
    }
}
