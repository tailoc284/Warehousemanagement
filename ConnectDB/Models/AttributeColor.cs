using System.ComponentModel.DataAnnotations;
using System.Collections.Generic;

namespace ConnectDB.Models
{
    public class AttributeColor
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(50)]
        public string Name { get; set; } // Ví dụ: "Red", "Blue", "Black"

        [Required]
        [StringLength(7)]
        public string HexCode { get; set; } // Ví dụ: "#FF0000"

        public bool IsDeleted { get; set; } = false;

        public virtual ICollection<ProductVariant> ProductVariants { get; set; } = new List<ProductVariant>();
    }
}
