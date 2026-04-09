using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ConnectDB.Models
{
    public class Coupon
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(50)]
        public string Code { get; set; }  // Mã giảm giá

        [MaxLength(200)]
        public string Description { get; set; }

        [Required]
        [Column(TypeName = "decimal(18,2)")]
        public decimal DiscountAmount { get; set; }  // Số tiền giảm hoặc %

        public bool IsPercentage { get; set; }  // true: %, false: fixed amount

        [Column(TypeName = "decimal(18,2)")]
        public decimal? MinOrderValue { get; set; } // Giá trị đơn hàng tối thiểu để áp dụng

        [Column(TypeName = "decimal(18,2)")]
        public decimal? MaxDiscountAmount { get; set; } // Số tiền giảm tối đa (nếu dùng %)

        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }

        public int? UsageLimit { get; set; }  // Giới hạn số lần sử dụng
        public int UsedCount { get; set; } = 0;

        public bool IsActive { get; set; } = true;
        
        [MaxLength(20)]
        public string CouponType { get; set; } = "Product"; // Product, Shipping

        // Voucher dành riêng cho người dùng cụ thể (khách VIP, v.v.)
        public int? UserId { get; set; }

        [MaxLength(50)]
        public string TargetAudience { get; set; } = "All"; // All, NewCustomer, LoyalCustomer

        // Số lượng sản phẩm tối thiểu trong đơn để áp dụng voucher
        public int? MinItemCount { get; set; }
    }
}
