using Microsoft.EntityFrameworkCore;
using ConnectDB.Models;

namespace ConnectDB.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<Product> Products { get; set; }
        public DbSet<Category> Categories { get; set; }
        public DbSet<Supplier> Suppliers { get; set; }
        public DbSet<User> Users { get; set; }
        public DbSet<Role> Roles { get; set; }
        public DbSet<CartItem> CartItems { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderDetail> OrderDetails { get; set; }
        public DbSet<WishlistItem> WishlistItems { get; set; }
        public DbSet<Review> Reviews { get; set; }
        public DbSet<Coupon> Coupons { get; set; }
        public DbSet<BlogPost> BlogPosts { get; set; }
        public DbSet<Contact> Contacts { get; set; }
        public DbSet<Banner> Banners { get; set; }
        public DbSet<ShippingZone> ShippingZones { get; set; }
        public DbSet<AttributeColor> AttributeColors { get; set; }
        public DbSet<AttributeSize> AttributeSizes { get; set; }
        public DbSet<ChatSession> ChatSessions { get; set; }
        public DbSet<ChatMessage> ChatMessages { get; set; }
        public DbSet<FlashSale> FlashSales { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // ===== FIX DECIMAL =====
            modelBuilder.Entity<Product>()
                .Property(p => p.Price)
                .HasPrecision(18, 2);

            // ===== INDEXES FOR PERFORMANCE =====
            modelBuilder.Entity<Product>().HasIndex(p => p.CategoryId);
            modelBuilder.Entity<Product>().HasIndex(p => p.Price);
            modelBuilder.Entity<Product>().HasIndex(p => p.IsDeleted);
            modelBuilder.Entity<Product>().HasIndex(p => p.Name);
            modelBuilder.Entity<Product>().HasIndex(p => p.CreatedAt);

            // ===== RELATIONSHIP =====

            // Product - Category
            modelBuilder.Entity<Product>()
                .HasOne(p => p.Category)
                .WithMany(c => c.Products) // ✅ FIX
                .HasForeignKey(p => p.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);

            // Product - Supplier
            modelBuilder.Entity<Product>()
                .HasOne(p => p.Supplier)
                .WithMany(s => s.Products) // ✅ FIX
                .HasForeignKey(p => p.SupplierId)
                .OnDelete(DeleteBehavior.Restrict);

            // User - Role
            modelBuilder.Entity<User>()
                .HasOne(u => u.Role)
                .WithMany(r => r.Users) // ✅ FIX
                .HasForeignKey(u => u.RoleId)
                .OnDelete(DeleteBehavior.Restrict);

            // ProductVariant - Color
            modelBuilder.Entity<ProductVariant>()
                .HasOne(pv => pv.AttributeColor)
                .WithMany(c => c.ProductVariants)
                .HasForeignKey(pv => pv.ColorId)
                .OnDelete(DeleteBehavior.SetNull);

            // ProductVariant - Size
            modelBuilder.Entity<ProductVariant>()
                .HasOne(pv => pv.AttributeSize)
                .WithMany(s => s.ProductVariants)
                .HasForeignKey(pv => pv.SizeId)
                .OnDelete(DeleteBehavior.SetNull);

            // ===== FIX TABLE NAMES =====
            modelBuilder.Entity<ProductVariant>().ToTable("ProductVariant");
            modelBuilder.Entity<ProductImage>().ToTable("ProductImage");
            modelBuilder.Entity<Inventory>().ToTable("Inventory");

            // ChatSession - ChatMessage
            modelBuilder.Entity<ChatSession>()
                .HasMany(cs => cs.Messages)
                .WithOne(cm => cm.ChatSession)
                .HasForeignKey(cm => cm.ChatSessionId)
                .OnDelete(DeleteBehavior.Cascade);
        }
        public DbSet<ConnectDB.Models.ProductImage> ProductImages { get; set; } = default!;
        public DbSet<ConnectDB.Models.ProductVariant> ProductVariants { get; set; } = default!;
        public DbSet<ConnectDB.Models.Inventory> Inventories { get; set; } = default!;

        public override int SaveChanges()
        {
            var deletedEntries = ChangeTracker.Entries()
                .Where(e => e.State == EntityState.Deleted)
                .Select(e => e.Metadata.GetTableName())
                .Distinct()
                .ToList();

            var result = base.SaveChanges();

            foreach (var tableName in deletedEntries)
            {
                if (string.IsNullOrEmpty(tableName)) continue;

                try
                {
                    using (var command = Database.GetDbConnection().CreateCommand())
                    {
                        command.CommandText = $"SELECT COUNT(*) FROM [{tableName}]";
                        if (command.Connection.State != System.Data.ConnectionState.Open)
                        {
                            command.Connection.Open();
                        }
                        var countObj = command.ExecuteScalar();
                        var count = countObj != null ? Convert.ToInt32(countObj) : -1;
                        if (count == 0)
                        {
                            command.CommandText = $"DBCC CHECKIDENT ('[{tableName}]', RESEED, 0)";
                            command.ExecuteNonQuery();
                        }
                    }
                }
                catch (System.Exception ex)
                {
                    System.Diagnostics.Debug.WriteLine($"Failed to reseed table {tableName}: {ex.Message}");
                }
            }

            return result;
        }

        public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            var deletedEntries = ChangeTracker.Entries()
                .Where(e => e.State == EntityState.Deleted)
                .Select(e => e.Metadata.GetTableName())
                .Distinct()
                .ToList();

            var result = await base.SaveChangesAsync(cancellationToken);

            foreach (var tableName in deletedEntries)
            {
                if (string.IsNullOrEmpty(tableName)) continue;

                try
                {
                    using (var command = Database.GetDbConnection().CreateCommand())
                    {
                        command.CommandText = $"SELECT COUNT(*) FROM [{tableName}]";
                        if (command.Connection.State != System.Data.ConnectionState.Open)
                        {
                            await command.Connection.OpenAsync(cancellationToken);
                        }
                        var countObj = await command.ExecuteScalarAsync(cancellationToken);
                        var count = countObj != null ? Convert.ToInt32(countObj) : -1;
                        if (count == 0)
                        {
                            command.CommandText = $"DBCC CHECKIDENT ('[{tableName}]', RESEED, 0)";
                            await command.ExecuteNonQueryAsync(cancellationToken);
                        }
                    }
                }
                catch (System.Exception ex)
                {
                    System.Diagnostics.Debug.WriteLine($"Failed to reseed table {tableName}: {ex.Message}");
                }
            }

            return result;
        }
    }
}