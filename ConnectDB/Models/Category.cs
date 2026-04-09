using System.Text.Json.Serialization;

namespace ConnectDB.Models
{
    public class Category
    {
        public int Id { get; set; }
        public string Name { get; set; }

        public string? Slug { get; set; }
        public string? ImageUrl { get; set; }
        public int? ParentCategoryId { get; set; }

        [JsonIgnore]
        public List<Product>? Products { get; set; }
        public bool IsDeleted { get; set; } = false;
    }
}
