using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace ConnectDB.Models
{
    public class User
    {
        public int Id { get; set; }

        public string Username { get; set; }
        public string Email { get; set; } = string.Empty;

        public string Password { get; set; }

        [System.ComponentModel.DataAnnotations.MaxLength(255)]
        public string? FullName { get; set; }

        [System.ComponentModel.DataAnnotations.MaxLength(20)]
        public string? PhoneNumber { get; set; }

        [System.ComponentModel.DataAnnotations.MaxLength(500)]
        public string? Address { get; set; }

        public string? Gender { get; set; } // Nam, Nữ, Khác
        public DateTime? Birthday { get; set; }

        public string? AvatarUrl { get; set; }

        public int RoleId { get; set; }

        public Role? Role { get; set; }

        [JsonIgnore]
        public List<Order> Orders { get; set; } = new List<Order>();
        public bool IsDeleted { get; set; } = false;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        [NotMapped]
        public int CompletedOrdersCount { get; set; }

        [NotMapped]
        public string CustomerType { get; set; } = "Mới";
    }
}