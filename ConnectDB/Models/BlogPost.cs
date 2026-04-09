using Microsoft.AspNetCore.Mvc.ModelBinding; // Thêm using này
using Microsoft.AspNetCore.Mvc.ModelBinding.Validation;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ConnectDB.Models
{
	public class BlogPost
	{
		[Key]
		public int Id { get; set; }

		[Required]
		[MaxLength(200)]
		public string Title { get; set; }

		[Required]
		public string Content { get; set; }

		[MaxLength(500)]
		public string Summary { get; set; }

		public string FeaturedImageUrl { get; set; }

		[Required]
		public int AuthorId { get; set; }

		public DateTime CreatedAt { get; set; } = DateTime.Now;
		public DateTime? UpdatedAt { get; set; }

		public bool IsPublished { get; set; } = false;

		[ForeignKey("AuthorId")]
		[ValidateNever]  // 👈 Bỏ qua validation cho navigation property
		public virtual User Author { get; set; }
	}
}