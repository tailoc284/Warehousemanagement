using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace ConnectDB.Models
{
    public class Inventory
    {
        [Key]
        public int Id { get; set; }

        public int VariantId { get; set; }

        public int Quantity { get; set; } // Số lượng nhập của lô này

        [Required]
        [Column(TypeName = "decimal(18,2)")]
        public decimal ImportPrice { get; set; } // Giá nhập thực tế

        public int? SupplierId { get; set; } // Nhà cung cấp của lô này
        public string? Note { get; set; } // Ghi chú lô kho

        [ForeignKey("VariantId")]
        [Microsoft.AspNetCore.Mvc.ModelBinding.Validation.ValidateNever]
        [JsonIgnore]
        public virtual ProductVariant? ProductVariant { get; set; }
        public bool IsDeleted { get; set; } = false;
    }
}