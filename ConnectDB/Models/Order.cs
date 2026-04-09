using Microsoft.AspNetCore.Mvc.ModelBinding; // Thêm using này
using Microsoft.AspNetCore.Mvc.ModelBinding.Validation;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ConnectDB.Models
{
    public class Order
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int UserId { get; set; }

        public DateTime OrderDate { get; set; } = DateTime.Now;

        [Required]
        [Column(TypeName = "decimal(18,2)")]
        public decimal TotalAmount { get; set; }

        [Required]
        [MaxLength(50)]
        public string Status { get; set; } = "Pending";

        [MaxLength(500)]
        public string ShippingAddress { get; set; }

        [MaxLength(20)]
        public string PhoneNumber { get; set; }

        public string? CouponCode { get; set; }
        
        public string? TrackingNumber { get; set; } // Mã vận đơn
        
        public string? CustomerNote { get; set; } // Ghi chú của khách hàng

        [MaxLength(50)]
        public string PaymentMethod { get; set; } = "COD";

        [MaxLength(50)]
        public string PaymentStatus { get; set; } = "Unpaid";

        [Column(TypeName = "decimal(18,2)")]
        public decimal DiscountAmount { get; set; } = 0;

        [Column(TypeName = "decimal(18,2)")]
        public decimal ShippingFee { get; set; } = 0;

        // Shipping zone (optional) – determines fee based on distance
        public int? ShippingZoneId { get; set; }

        // Navigation to the shipping zone
        [ValidateNever]
        public virtual ShippingZone? ShippingZone { get; set; }

        [ForeignKey("UserId")]
        [ValidateNever]   // 👈 Bỏ qua validation
        public virtual User User { get; set; }

        public virtual ICollection<OrderDetail> OrderDetails { get; set; } = new List<OrderDetail>();
        public bool IsDeleted { get; set; } = false;
    }
}