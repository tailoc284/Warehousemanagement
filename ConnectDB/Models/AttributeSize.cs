using System.ComponentModel.DataAnnotations;
using System.Collections.Generic;

namespace ConnectDB.Models
{
    public class AttributeSize
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(50)]
        public string Name { get; set; } // Ví dụ: "S", "M", "L", "XL", "39", "40"

        public bool IsDeleted { get; set; } = false;

        public virtual ICollection<ProductVariant> ProductVariants { get; set; } = new List<ProductVariant>();
    }
}
