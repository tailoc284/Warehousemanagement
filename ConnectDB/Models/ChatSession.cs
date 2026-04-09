using System;
using System.Collections.Generic;

namespace ConnectDB.Models
{
    public class ChatSession
    {
        public int Id { get; set; }
        public string ClientId { get; set; }
        public string CustomerName { get; set; }
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
        
        public ICollection<ChatMessage> Messages { get; set; }
    }
}
