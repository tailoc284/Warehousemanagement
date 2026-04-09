using Microsoft.AspNetCore.Mvc.ModelBinding;  // Thêm using này
using Microsoft.AspNetCore.Mvc.ModelBinding.Validation;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ConnectDB.Models
{
    public class CartItem
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int UserId { get; set; }

        [Required]
        public int VariantId { get; set; }

        [Required]
        [Range(1, int.MaxValue)]
        public int Quantity { get; set; }

        public DateTime AddedDate { get; set; } = DateTime.Now;

        [ForeignKey("UserId")]
        [ValidateNever]
        public virtual User User { get; set; }

        [ForeignKey("VariantId")]
        [ValidateNever]
        public virtual ProductVariant ProductVariant { get; set; }
    }
}