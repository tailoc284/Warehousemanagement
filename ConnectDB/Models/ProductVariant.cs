using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace ConnectDB.Models
{
    public class ProductVariant
    {
        public ProductVariant()
        {
            Inventories = new List<Inventory>();  // ✅ Khởi tạo collection rỗng
        }

        [Key]
        public int Id { get; set; }

        public int ProductId { get; set; }

        public int? ColorId { get; set; }  // Thay cho string Color
        public int? SizeId { get; set; }   // Thay cho string Size

        public string? Image { get; set; } // Ảnh riêng cho biến thể màu sắc

        [Required]
        public string SKU { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal? PriceOverride { get; set; }

        public int TotalStock { get; set; }

        public bool IsDeleted { get; set; } = false; // Thêm Soft Delete

        [ForeignKey("ProductId")]
        public virtual Product? Product { get; set; }

        [ForeignKey("ColorId")]
        public virtual AttributeColor? AttributeColor { get; set; }

        [ForeignKey("SizeId")]
        public virtual AttributeSize? AttributeSize { get; set; }

        // Liên kết tới kho hàng theo lô
        [JsonIgnore]
        public virtual ICollection<Inventory> Inventories { get; set; }
    }
}