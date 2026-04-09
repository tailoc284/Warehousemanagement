namespace ConnectDB.Models
{
    public class Role
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public List<User>? Users { get; set; } // cho phép null
        public bool IsDeleted { get; set; } = false;
    }
}
