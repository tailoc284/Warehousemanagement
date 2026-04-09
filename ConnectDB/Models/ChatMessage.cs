using System;
using System.Text.Json.Serialization;

namespace ConnectDB.Models
{
    public class ChatMessage
    {
        public int Id { get; set; }
        public int ChatSessionId { get; set; }
        public string Sender { get; set; }
        public string Message { get; set; }
        public DateTime Timestamp { get; set; }

        [JsonIgnore]
        public ChatSession ChatSession { get; set; }
    }
}
