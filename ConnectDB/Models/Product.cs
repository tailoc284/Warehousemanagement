using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace ConnectDB.Models
{
    public class Product
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(255)]
        public string Name { get; set; }

        // Ảnh đại diện chính (Thường dùng hiển thị ở Thumbnail giỏ hàng/danh sách)
        public string? Image { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal Price { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal? DiscountPrice { get; set; } // Giá khuyến mãi (nếu có)

        // --- Bổ sung các thuộc tính thời trang (Streetwear vibe) ---

        public string? SKU { get; set; } // Mã sản phẩm chính

        public string? Description { get; set; } // Mô tả chi tiết sản phẩm

        public string? Material { get; set; } // Chất liệu (Cotton, Nỉ, Chân cua...)

        public string? Fit { get; set; } // Dáng áo (Oversize, Slim-fit, Boxy...)

        public string? Slug { get; set; } // Đường dẫn SEO (ao-thun-trapstar-den)

        public bool IsNewArrival { get; set; } = true;

        public bool IsFeatured { get; set; } = false;

        public DateTime CreatedAt { get; set; } = DateTime.Now;

        // --- Foreign Keys ---

        public int CategoryId { get; set; }
        public int SupplierId { get; set; }

        // --- Navigation Properties ---

        public virtual Category? Category { get; set; }
        public virtual Supplier? Supplier { get; set; }

        // 1 Sản phẩm có nhiều ảnh (Gallery)
        public virtual ICollection<ProductImage> ProductImages { get; set; } = new List<ProductImage>();

        // 1 Sản phẩm có nhiều biến thể (Size/Color)
        public virtual ICollection<ProductVariant> ProductVariants { get; set; } = new List<ProductVariant>();

        // Các tương tác khác trong dự án của bro
        [JsonIgnore]
        public virtual ICollection<Review> Reviews { get; set; } = new List<Review>();

        [JsonIgnore]
        public virtual ICollection<WishlistItem> WishlistItems { get; set; } = new List<WishlistItem>();
        public bool IsDeleted { get; set; } = false;
    }
}