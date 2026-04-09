using Microsoft.EntityFrameworkCore;
using ConnectDB.Data;
using ConnectDB.Models;
using ConnectDB.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// Đăng ký SQL Server
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddMemoryCache();
builder.Services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;
});
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
        options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
    });
builder.Services.AddScoped<IEmailService, EmailService>();
builder.Services.AddScoped<IShippingService, ShippingService>();
builder.Services.AddHttpClient<IGhnService, GhnService>();
builder.Services.AddScoped<IGhnService, GhnService>();
builder.Services.AddScoped<IVNPayService, VNPayService>();

try 
{
    var redis = StackExchange.Redis.ConnectionMultiplexer.Connect("localhost:6379");
    builder.Services.AddSingleton<StackExchange.Redis.IConnectionMultiplexer>(redis);
    builder.Services.AddSingleton<IRedisService, RedisService>();
}
catch (System.Exception ex)
{
    // Ignore if Redis is not running locally
    System.Console.WriteLine("Redis is not running: " + ex.Message);
}

builder.Services.AddSignalR();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.AddSecurityDefinition("Bearer", new Microsoft.OpenApi.Models.OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = Microsoft.OpenApi.Models.SecuritySchemeType.ApiKey,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = Microsoft.OpenApi.Models.ParameterLocation.Header,
        Description = "Nhập 'Bearer' [space] và token của bạn.\r\n\r\nVí dụ: \"Bearer eyJhbGci...\""
    });
    c.AddSecurityRequirement(new Microsoft.OpenApi.Models.OpenApiSecurityRequirement
    {
        {
            new Microsoft.OpenApi.Models.OpenApiSecurityScheme
            {
                Reference = new Microsoft.OpenApi.Models.OpenApiReference
                {
                    Type = Microsoft.OpenApi.Models.ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            new string[] {}
        }
    });
});


// Enable CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll",
        builder =>
        {
            builder.SetIsOriginAllowed(_ => true)
                   .AllowAnyMethod()
                   .AllowAnyHeader()
                   .AllowCredentials();
        });
});

// Configure JWT Authentication
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"],
        ValidAudience = builder.Configuration["Jwt:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"] ?? "ThisIsMySuperSecretKeyForJwtAuthenticationWhichShouldBeLongEnough!"))
    };
});

builder.Services.AddAuthorization();


var app = builder.Build();

// Configure Middleware
app.UseResponseCompression();
app.UseCors("AllowAll");
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// app.UseHttpsRedirection();
app.UseStaticFiles(); // Serve files from wwwroot
app.UseAuthentication();
app.UseAuthorization();

// Seeding Data
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    
    // Seed Admin User if none exists
    if (!context.Users.Any(u => u.Username == "admin1"))
    {
        context.Users.Add(new User 
        { 
            Username = "admin1", 
            Password = "password123", // Note: In production this should be hashed
            FullName = "Administrator",
            Email = "admin@example.com",
            RoleId = 1, // Assuming 1 is Admin
            IsDeleted = false 
        });
        context.SaveChanges();
    }

    var adminUser = context.Users.First(u => u.Username == "admin1");

    // Seed Category if empty
    if (!context.Categories.Any())
    {
        context.Categories.Add(new Category { Name = "Shoes", Slug = "shoes", IsDeleted = false });
        context.SaveChanges();
    }

    var defaultCategory = context.Categories.First();

    // Seed Product if empty
    if (!context.Products.Any())
    {
        context.Products.AddRange(new List<Product>
        {
            new Product { Name = "Nike Air Force 1", SKU = "NIKE-AF1", CategoryId = defaultCategory.Id, Price = 120, IsDeleted = false, CreatedAt = DateTime.Now },
            new Product { Name = "Adidas Superstar", SKU = "ADI-SS", CategoryId = defaultCategory.Id, Price = 100, IsDeleted = false, CreatedAt = DateTime.Now },
            new Product { Name = "Puma Suede", SKU = "PUMA-S", CategoryId = defaultCategory.Id, Price = 80, IsDeleted = false, CreatedAt = DateTime.Now }
        });
        context.SaveChanges();
    }

    // Seed Colors if empty or very few
    if (!context.AttributeColors.Any(c => c.Name == "Blue"))
    {
        context.AttributeColors.AddRange(new List<AttributeColor>
        {
            new AttributeColor { Name = "Blue", HexCode = "#0000FF" },
            new AttributeColor { Name = "Yellow", HexCode = "#FFFF00" },
            new AttributeColor { Name = "Green", HexCode = "#008000" },
            new AttributeColor { Name = "Pink", HexCode = "#FFC0CB" },
            new AttributeColor { Name = "Gray", HexCode = "#808080" },
            new AttributeColor { Name = "Orange", HexCode = "#FFA500" }
        });
    }

    // Seed Sizes if empty or very few
    if (!context.AttributeSizes.Any(s => s.Name == "L"))
    {
        context.AttributeSizes.AddRange(new List<AttributeSize>
        {
            new AttributeSize { Name = "L" },
            new AttributeSize { Name = "XL" },
            new AttributeSize { Name = "XXL" },
            new AttributeSize { Name = "38" },
            new AttributeSize { Name = "39" },
            new AttributeSize { Name = "40" },
            new AttributeSize { Name = "41" },
            new AttributeSize { Name = "42" }
        });
    }

    context.SaveChanges();

    // Seed ProductVariants if empty
    if (!context.ProductVariants.Any())
    {
        var nike = context.Products.FirstOrDefault(p => p.SKU == "NIKE-AF1");
        var adidas = context.Products.FirstOrDefault(p => p.SKU == "ADI-SS");
        var puma = context.Products.FirstOrDefault(p => p.SKU == "PUMA-S");

        var sizeL = context.AttributeSizes.FirstOrDefault(s => s.Name == "L");
        var sizeXL = context.AttributeSizes.FirstOrDefault(s => s.Name == "XL");
        var colorBlue = context.AttributeColors.FirstOrDefault(c => c.Name == "Blue");
        var colorYellow = context.AttributeColors.FirstOrDefault(c => c.Name == "Yellow");

        if (nike != null)
        {
            context.ProductVariants.AddRange(new List<ProductVariant>
            {
                new ProductVariant { ProductId = nike.Id, SizeId = sizeL?.Id, ColorId = colorBlue?.Id, SKU = "NIKE-AF1-L-BLUE", TotalStock = 25 },
                new ProductVariant { ProductId = nike.Id, SizeId = sizeXL?.Id, ColorId = colorYellow?.Id, SKU = "NIKE-AF1-XL-YELLOW", TotalStock = 25 }
            });
        }
        if (adidas != null)
        {
            context.ProductVariants.AddRange(new List<ProductVariant>
            {
                new ProductVariant { ProductId = adidas.Id, SizeId = sizeL?.Id, ColorId = colorBlue?.Id, SKU = "ADI-SS-L-BLUE", TotalStock = 1 }
            });
        }
        if (puma != null)
        {
            context.ProductVariants.AddRange(new List<ProductVariant>
            {
                new ProductVariant { ProductId = puma.Id, SizeId = sizeL?.Id, ColorId = colorBlue?.Id, SKU = "PUMA-S-L-BLUE", TotalStock = 15 }
            });
        }
        context.SaveChanges();
    }

    // Seed ShippingZones if empty
    if (!context.ShippingZones.Any())
    {
        context.ShippingZones.AddRange(new List<ShippingZone>
        {
            // Nội thành
            new ShippingZone { Name = "Quận 1", BaseCost = 15000, CostPerKm = 0, DistanceKm = 0 },
            new ShippingZone { Name = "Quận 3", BaseCost = 15000, CostPerKm = 0, DistanceKm = 0 },
            new ShippingZone { Name = "Quận 4", BaseCost = 15000, CostPerKm = 0, DistanceKm = 0 },
            new ShippingZone { Name = "Quận 5", BaseCost = 15000, CostPerKm = 0, DistanceKm = 0 },
            new ShippingZone { Name = "Quận 10", BaseCost = 15000, CostPerKm = 0, DistanceKm = 0 },
            new ShippingZone { Name = "Quận 11", BaseCost = 15000, CostPerKm = 0, DistanceKm = 0 },
            new ShippingZone { Name = "Quận Phú Nhuận", BaseCost = 15000, CostPerKm = 0, DistanceKm = 0 },
            new ShippingZone { Name = "Quận Bình Thạnh", BaseCost = 15000, CostPerKm = 0, DistanceKm = 0 },
            new ShippingZone { Name = "Quận Gò Vấp", BaseCost = 15000, CostPerKm = 0, DistanceKm = 0 },
            new ShippingZone { Name = "Quận Tân Bình", BaseCost = 15000, CostPerKm = 0, DistanceKm = 0 },

            // Ngoại thành
            new ShippingZone { Name = "Quận 7", BaseCost = 25000, CostPerKm = 0, DistanceKm = 0 },
            new ShippingZone { Name = "Quận 8", BaseCost = 25000, CostPerKm = 0, DistanceKm = 0 },
            new ShippingZone { Name = "Quận 12", BaseCost = 25000, CostPerKm = 0, DistanceKm = 0 },
            new ShippingZone { Name = "Quận Tân Phú", BaseCost = 25000, CostPerKm = 0, DistanceKm = 0 },
            new ShippingZone { Name = "Quận Bình Tân", BaseCost = 25000, CostPerKm = 0, DistanceKm = 0 },
            new ShippingZone { Name = "Thành phố Thủ Đức", BaseCost = 25000, CostPerKm = 0, DistanceKm = 0 },

            // Huyện xa
            new ShippingZone { Name = "Huyện Bình Chánh", BaseCost = 35000, CostPerKm = 0, DistanceKm = 0 },
            new ShippingZone { Name = "Huyện Hóc Môn", BaseCost = 35000, CostPerKm = 0, DistanceKm = 0 },
            new ShippingZone { Name = "Huyện Củ Chi", BaseCost = 35000, CostPerKm = 0, DistanceKm = 0 },
            new ShippingZone { Name = "Huyện Nhà Bè", BaseCost = 35000, CostPerKm = 0, DistanceKm = 0 },
            new ShippingZone { Name = "Huyện Cần Giờ", BaseCost = 45000, CostPerKm = 0, DistanceKm = 0 },

            // Tỉnh thành khác
            new ShippingZone { Name = "Tỉnh / Thành khác", BaseCost = 40000, CostPerKm = 0, DistanceKm = 0 }
        });
        context.SaveChanges();
    }
}

app.MapControllers();
app.MapHub<ConnectDB.Hubs.NotificationHub>("/notificationHub");
app.MapHub<ConnectDB.Hubs.ChatHub>("/chatHub");
app.Run();