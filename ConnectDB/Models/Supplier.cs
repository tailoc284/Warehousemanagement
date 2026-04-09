using System.Text.Json.Serialization;

namespace ConnectDB.Models
{
    public class Supplier
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Phone { get; set; }
        public string Email { get; set; }
        public string ContactPerson { get; set; }
        public string Address { get; set; }

        [JsonIgnore]
        public List<Product>? Products { get; set; }
        public bool IsDeleted { get; set; } = false;
    }
}
