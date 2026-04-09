using Microsoft.AspNetCore.SignalR;
using ConnectDB.Data;
using ConnectDB.Models;
using System.Threading.Tasks;
using System;
using Microsoft.EntityFrameworkCore;
using System.Linq;

namespace ConnectDB.Hubs
{
    public class ChatHub : Hub
    {
        private readonly AppDbContext _context;

        public ChatHub(AppDbContext context)
        {
            _context = context;
        }

        public override async Task OnConnectedAsync()
        {
            await base.OnConnectedAsync();
        }

        public override async Task OnDisconnectedAsync(Exception exception)
        {
            await base.OnDisconnectedAsync(exception);
        }

        // Khách hàng gửi tin nhắn cho admin
        public async Task SendMessageToAdmin(string clientId, string customerName, string message)
        {
            // Kiểm tra session
            var session = await _context.ChatSessions.FirstOrDefaultAsync(s => s.ClientId == clientId && s.IsActive);
            if (session == null)
            {
                session = new ChatSession
                {
                    ClientId = clientId,
                    CustomerName = customerName,
                    IsActive = true,
                    CreatedAt = DateTime.Now
                };
                _context.ChatSessions.Add(session);
                await _context.SaveChangesAsync();
            }

            var chatMessage = new ChatMessage
            {
                ChatSessionId = session.Id,
                Sender = "Customer",
                Message = message,
                Timestamp = DateTime.Now
            };

            _context.ChatMessages.Add(chatMessage);
            await _context.SaveChangesAsync();

            // Gửi tin nhắn cho tất cả admin đang lắng nghe trong nhóm "Admins"
            await Clients.Group("Admins").SendAsync("ReceiveMessageFromCustomer", clientId, customerName, message, chatMessage.Timestamp);
            
            // Gửi lại cho khách để xác nhận
            await Clients.Caller.SendAsync("MessageSent", message, chatMessage.Timestamp);
        }

        // Admin gửi tin nhắn cho khách hàng
        public async Task SendMessageToCustomer(string clientId, string message)
        {
            var session = await _context.ChatSessions.FirstOrDefaultAsync(s => s.ClientId == clientId && s.IsActive);
            if (session != null)
            {
                var chatMessage = new ChatMessage
                {
                    ChatSessionId = session.Id,
                    Sender = "Admin",
                    Message = message,
                    Timestamp = DateTime.Now
                };

                _context.ChatMessages.Add(chatMessage);
                await _context.SaveChangesAsync();

                // Ở đây ta có thể dùng connectionId nếu lưu lại, hoặc broadcast với clientId
                await Clients.All.SendAsync("ReceiveMessageFromAdmin", clientId, message, chatMessage.Timestamp);
            }
        }

        // Admin tham gia nhóm
        public async Task JoinAdminGroup()
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, "Admins");
        }
    }
}
