using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ConnectDB.Data;
using ConnectDB.Models;
using System.Text.Json;
using System.Security.Claims;

namespace ConnectDB.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AiChatController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AiChatController(AppDbContext context)
        {
            _context = context;
        }

        public class ChatRequest
        {
            public string Message { get; set; }
            public List<ChatMessage> History { get; set; }
        }

        public class ChatMessage
        {
            public string Role { get; set; }
            public string Content { get; set; }
        }

        private async Task<string> GetCurrentUserNameAsync()
        {
            try
            {
                var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (int.TryParse(userIdStr, out int userId))
                {
                    var user = await _context.Users.FindAsync(userId);
                    return user?.FullName ?? user?.Username;
                }
            }
            catch {}
            return null;
        }

        [HttpPost]
        public async Task<IActionResult> Chat([FromBody] ChatRequest request)
        {
            var userMessage = request.Message.Trim();
            var lowerMsg = userMessage.ToLower();
            var userName = await GetCurrentUserNameAsync();
            var prefix = !string.IsNullOrEmpty(userName) ? $"Dạ anh/chị {userName}, " : "Dạ, ";

            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            int? loggedInUserId = null;
            if (int.TryParse(userIdStr, out int parsedId))
            {
                loggedInUserId = parsedId;
            }

            // 1. GREETINGS
            if (lowerMsg == "hi" || lowerMsg == "hello" || lowerMsg.StartsWith("chào") || lowerMsg.Contains("xin chào") || lowerMsg.Contains("alo"))
            {
                return Ok(new
                {
                    content = $"{prefix}Trapstar AI xin chào! 🌟 Tôi là trợ lý ảo chính thức của Trapstar. Rất vui được hỗ trợ bạn hôm nay. Bạn muốn tìm kiếm sản phẩm mới, kiểm tra đơn hàng, xem giỏ hàng hay tìm mã giảm giá (voucher) ạ? 😊",
                    actions = new[] {
                        new { label = "XEM HÀNG MỚI", type = "link", url = "/san-pham", text = "", icon = "search" },
                        new { label = "TÌM HOODIE", type = "suggest", url = "", text = "tìm áo hoodie", icon = "search" },
                        new { label = "TÌM VOUCHER", type = "suggest", url = "", text = "xem mã giảm giá", icon = "search" }
                    }
                });
            }

            // 2. POLICIES (Shipping, Returns)
            if (lowerMsg.Contains("ship") || lowerMsg.Contains("giao hàng") || lowerMsg.Contains("phí vận chuyển") || lowerMsg.Contains("freeship"))
            {
                return Ok(new
                {
                    content = $"{prefix}Trapstar miễn phí vận chuyển (Freeship) cho mọi đơn hàng từ 500.000₫ trở lên bạn nhé! Với đơn dưới 500k, phí ship toàn quốc đồng giá là 30.000₫. Thời gian giao hàng từ 2-4 ngày làm việc.",
                    actions = new[] {
                        new { label = "TIẾP TỤC MUA SẮM", type = "link", url = "/san-pham", text = "", icon = "search" }
                    }
                });
            }

            if (lowerMsg.Contains("đổi trả") || lowerMsg.Contains("bảo hành") || lowerMsg.Contains("lỗi") || lowerMsg.Contains("đổi size"))
            {
                return Ok(new
                {
                    content = $"{prefix}Trapstar hỗ trợ đổi hàng trong vòng 7 ngày kể từ khi nhận nếu có lỗi từ nhà sản xuất hoặc mặc không vừa size (yêu cầu sản phẩm còn nguyên tag, chưa qua sử dụng). Bạn hoàn toàn yên tâm mua sắm nhé!",
                    actions = new[] {
                        new { label = "CHÍNH SÁCH CHI TIẾT", type = "link", url = "/lien-he", text = "", icon = "search" }
                    }
                });
            }

            // 3. STYLE ADVICE & RECOMMENDATION
            if (lowerMsg.Contains("tư vấn") || lowerMsg.Contains("phối đồ") || lowerMsg.Contains("mặc gì") || lowerMsg.Contains("outfit") || lowerMsg.Contains("đẹp") || lowerMsg.Contains("phong cách"))
            {
                return Ok(new
                {
                    content = $"{prefix}để có một outfit chuẩn Streetwear phong cách Trapstar, bạn có thể kết hợp một chiếc Áo Hoodie Oversize cùng quần Cargo Pants đen cực ngầu, hoặc một chiếc Áo Thun Boxy thoải mái đi kèm quần Shorts Jeans bụi bặm. Bạn muốn tôi gợi ý mẫu áo hay quần cụ thể nào không?",
                    actions = new[] {
                        new { label = "GỢI Ý ÁO HOODIE", type = "suggest", url = "", text = "tìm áo hoodie", icon = "search" },
                        new { label = "GỢI Ý QUẦN CARGO", type = "suggest", url = "", text = "tìm quần cargo", icon = "search" }
                    }
                });
            }

            // 4. ACTIVE COUPONS / VOUCHERS CHECK
            if (lowerMsg.Contains("voucher") || lowerMsg.Contains("mã giảm giá") || lowerMsg.Contains("mã sale") || lowerMsg.Contains("coupon") || lowerMsg.Contains("mã khuyến mãi") || lowerMsg.Contains("code giảm giá"))
            {
                var coupons = await _context.Coupons
                    .Where(c => c.IsActive && c.EndDate >= DateTime.Now && c.UsedCount < (c.UsageLimit ?? int.MaxValue))
                    .ToListAsync();

                if (coupons.Any())
                {
                    var couponList = new List<object>();
                    foreach (var c in coupons)
                    {
                        string discountVal = c.IsPercentage ? $"{c.DiscountAmount:0}%" : $"{c.DiscountAmount:N0}₫";
                        string minOrder = (c.MinOrderValue.HasValue && c.MinOrderValue.Value > 0) ? $"cho đơn từ {c.MinOrderValue.Value:N0}₫" : "mọi đơn hàng";
                        string maxDiscount = (c.IsPercentage && c.MaxDiscountAmount.HasValue && c.MaxDiscountAmount.Value > 0) ? $" (tối đa {c.MaxDiscountAmount.Value:N0}₫)" : "";
                        string target = c.CouponType == "Shipping" ? "phí vận chuyển " : "";
                        
                        string desc = $"Giảm {discountVal} {target}{minOrder}{maxDiscount}.";
                        couponList.Add(new { code = c.Code, description = desc });
                    }

                    return Ok(new
                    {
                        content = $"{prefix}đây là các mã giảm giá siêu hấp dẫn đang hoạt động tại Trapstar Store. Bạn chỉ cần sao chép mã này và điền vào ô mã giảm giá ở trang Thanh toán để nhận ưu đãi nhé!",
                        coupons = couponList,
                        actions = new[] {
                            new { label = "MUA SẮM NGAY", type = "link", url = "/san-pham", text = "", icon = "search" }
                        }
                    });
                }
                else
                {
                    return Ok(new
                    {
                        content = $"{prefix}hiện tại chưa có mã giảm giá mới được cập nhật. Tuy nhiên, mọi đơn hàng từ 500.000₫ vẫn luôn được miễn phí vận chuyển trên toàn quốc nha!",
                        actions = new[] {
                            new { label = "XEM SẢN PHẨM", type = "link", url = "/san-pham", text = "", icon = "search" }
                        }
                    });
                }
            }

            // 4.5 DISCOUNTED / SALE PRODUCTS CHECK
            if (lowerMsg.Contains("sản phẩm sale") || lowerMsg.Contains("sản phẩm giảm giá") || 
                lowerMsg.Contains("đồ sale") || lowerMsg.Contains("hàng sale") || 
                lowerMsg.Contains("đang sale") || lowerMsg.Contains("khuyến mãi sản phẩm") || 
                lowerMsg.Contains("mua đồ sale") || lowerMsg.Contains("mua hàng sale") || 
                lowerMsg.Contains("sale") || lowerMsg.Contains("giảm giá") || lowerMsg.Contains("khuyến mãi"))
            {
                var saleProducts = await _context.Products
                    .Include(p => p.Category)
                    .Where(p => !p.IsDeleted && (p.DiscountPrice != null && p.DiscountPrice > 0 || p.Price < 1000000))
                    .OrderByDescending(p => p.Id)
                    .Take(3)
                    .ToListAsync();

                if (saleProducts.Any())
                {
                    var productList = new List<object>();
                    for (int i = 0; i < saleProducts.Count; i++)
                    {
                        var p = saleProducts[i];
                        bool isFlashSale = false;
                        double finalPrice = (double)p.Price;
                        double originalPrice = (double)p.Price;
                        int discountPercent = 0;

                        if (p.DiscountPrice.HasValue && p.DiscountPrice.Value > 0)
                        {
                            finalPrice = (double)p.DiscountPrice.Value;
                            discountPercent = (int)Math.Round((originalPrice - finalPrice) / originalPrice * 100);
                        }
                        else
                        {
                            // Apply dynamic flash sale formula using index/id seed
                            int seed = p.Id * 7;
                            discountPercent = 10 + (seed % 21);
                            finalPrice = Math.Round(originalPrice * (100 - discountPercent) / 100);
                            isFlashSale = true;
                        }

                        productList.Add(new {
                            Id = p.Id,
                            Name = p.Name,
                            Price = finalPrice,
                            OriginalPrice = originalPrice,
                            Discount = discountPercent,
                            IsFlashSale = isFlashSale,
                            Image = p.Image
                        });
                    }

                    return Ok(new
                    {
                        content = $"{prefix}đây là danh sách các sản phẩm đang được giảm giá/sale nhiều nhất tại Trapstar. Bạn xem thử nhé! 👇",
                        products = productList,
                        actions = new[] {
                            new { label = "XEM CHI TIẾT OUTLET", type = "link", url = "/outlet", text = "", icon = "search" },
                            new { label = "TÌM VOUCHER", type = "suggest", url = "", text = "xem mã giảm giá", icon = "search" }
                        }
                    });
                }
            }

            // 5. LIVE CART ITEMS CHECK
            if (lowerMsg.Contains("giỏ hàng") || lowerMsg.Contains("cart") || lowerMsg.Contains("giỏ"))
            {
                if (loggedInUserId.HasValue)
                {
                    var cartItems = await _context.CartItems
                        .Include(c => c.ProductVariant).ThenInclude(v => v.Product)
                        .Where(c => c.UserId == loggedInUserId.Value)
                        .ToListAsync();

                    if (cartItems.Any())
                    {
                        var cartContent = $"{prefix}giỏ hàng của bạn đang có {cartItems.Sum(c => c.Quantity)} sản phẩm:\n\n";
                        foreach (var item in cartItems)
                        {
                            var itemPrice = item.ProductVariant.Product.DiscountPrice ?? item.ProductVariant.Product.Price;
                            cartContent += $"• **{item.ProductVariant.Product.Name}** (SL: {item.Quantity}) - Đơn giá: {itemPrice:N0}₫\n";
                        }
                        cartContent += $"\nTổng giá trị giỏ hàng: **{cartItems.Sum(c => (c.ProductVariant.Product.DiscountPrice ?? c.ProductVariant.Product.Price) * c.Quantity):N0}₫**.";

                        return Ok(new
                        {
                            content = cartContent,
                            actions = new[] {
                                new { label = "XEM CHI TIẾT GIỎ HÀNG", type = "link", url = "/gio-hang", text = "", icon = "cart" },
                                new { label = "THANH TOÁN NGAY", type = "link", url = "/thanh-toan", text = "", icon = "cart" }
                            }
                        });
                    }
                    else
                    {
                        return Ok(new
                        {
                            content = $"{prefix}giỏ hàng của bạn hiện tại đang trống. Hãy lướt xem các mẫu sản phẩm mới nhất của chúng mình nhé!",
                            actions = new[] {
                                new { label = "BẮT ĐẦU MUA SẮM", type = "link", url = "/san-pham", text = "", icon = "search" }
                            }
                        });
                    }
                }
                else
                {
                    return Ok(new
                    {
                        content = "Dạ, giỏ hàng của bạn đang chờ bạn khám phá. Hãy đăng nhập để kiểm tra các món đồ bạn đã chọn nhé!",
                        actions = new[] {
                            new { label = "ĐĂNG NHẬP NGAY", type = "link", url = "/login", text = "", icon = "user" },
                            new { label = "XEM GIỎ HÀNG", type = "link", url = "/gio-hang", text = "", icon = "cart" }
                        }
                    });
                }
            }

            // 6. LIVE ORDERS STATUS CHECK
            if (lowerMsg.Contains("đơn hàng") || lowerMsg.Contains("order") || lowerMsg.Contains("kiểm tra đơn") || lowerMsg.Contains("trạng thái đơn"))
            {
                if (loggedInUserId.HasValue)
                {
                    var orders = await _context.Orders
                        .Where(o => o.UserId == loggedInUserId.Value && !o.IsDeleted)
                        .OrderByDescending(o => o.OrderDate)
                        .Take(3)
                        .ToListAsync();

                    if (orders.Any())
                    {
                        var orderContent = $"{prefix}đây là các đơn hàng gần đây của bạn tại cửa hàng:\n\n";
                        foreach (var o in orders)
                        {
                            string statusText = o.Status switch
                            {
                                "Pending" => "Đang chờ xử lý ⏳",
                                "Confirmed" => "Đã xác nhận ✔",
                                "Shipping" => "Đang vận chuyển 🚚",
                                "Completed" => "Hoàn thành thành công 🎉",
                                "Cancelled" => "Đã hủy bỏ ❌",
                                _ => o.Status
                            };
                            orderContent += $"• **Đơn hàng #{o.Id}** ({o.OrderDate:dd/MM/yyyy})\n   Trạng thái: **{statusText}**\n   Tổng thanh toán: **{o.TotalAmount:N0}₫** (COD/VNPAY)\n\n";
                        }

                        return Ok(new
                        {
                            content = orderContent,
                            actions = new[] {
                                new { label = "QUẢN LÝ ĐƠN HÀNG", type = "link", url = "/orders", text = "", icon = "package" }
                            }
                        });
                    }
                    else
                    {
                        return Ok(new
                        {
                            content = $"{prefix}bạn chưa có lịch sử mua hàng nào tại cửa hàng. Bạn có muốn chọn sản phẩm để tạo đơn đầu tiên không?",
                            actions = new[] {
                                new { label = "BỘ SƯU TẬP MỚI", type = "link", url = "/san-pham", text = "", icon = "search" }
                            }
                        });
                    }
                }
                else
                {
                    return Ok(new
                    {
                        content = "Vui lòng đăng nhập để tôi có thể hỗ trợ kiểm tra chi tiết trạng thái đơn hàng của bạn nhé!",
                        actions = new[] {
                            new { label = "ĐĂNG NHẬP NGAY", type = "link", url = "/login", text = "", icon = "user" }
                        }
                    });
                }
            }

            // 7. STORE LOCATIONS
            if (lowerMsg.Contains("địa chỉ") || lowerMsg.Contains("cửa hàng") || lowerMsg.Contains("chi nhánh") || lowerMsg.Contains("store") || lowerMsg.Contains("ở đâu"))
            {
                return Ok(new
                {
                    content = $"{prefix}Trapstar Store hiện có mặt tại các chi nhánh trung tâm sầm uất: Vincom Đồng Khởi (Q1), Trung tâm Q10 (Sư Vạn Hạnh) và AEON Mall Bình Tân. Chúng tôi mở cửa từ 9:00 - 22:00 tất cả các ngày trong tuần!",
                    actions = new[] {
                        new { label = "XEM HỆ THỐNG STORE", type = "link", url = "/gioi-thieu", text = "", icon = "search" }
                    }
                });
            }

            // 8. DYNAMIC PRODUCT SEARCH WITH CRITERIA
            var query = _context.Products.Include(p => p.Category).Where(p => !p.IsDeleted);
            string filterDesc = "";
            bool productMatched = false;

            // Search by Category
            if (lowerMsg.Contains("giày") || lowerMsg.Contains("shoes") || lowerMsg.Contains("sneaker"))
            {
                query = query.Where(p => p.Category.Name.Contains("Shoes") || p.Name.Contains("giày") || p.Name.Contains("giay") || p.Category.Name.Contains("Giày"));
                filterDesc += "giày ";
                productMatched = true;
            }
            else if (lowerMsg.Contains("hoodie") || lowerMsg.Contains("jacket") || lowerMsg.Contains("áo khoác"))
            {
                query = query.Where(p => p.Name.Contains("Hoodie") || p.Name.Contains("Jacket") || p.Category.Name.Contains("Hoodie") || p.Name.Contains("Khoác"));
                filterDesc += "áo khoác/hoodie ";
                productMatched = true;
            }
            else if (lowerMsg.Contains("áo thun") || lowerMsg.Contains("t-shirt") || lowerMsg.Contains("tee") || lowerMsg.Contains("áo"))
            {
                query = query.Where(p => p.Category.Name.Contains("Shirt") || p.Name.Contains("Tee") || p.Name.Contains("áo") || p.Category.Name.Contains("Áo"));
                filterDesc += "áo ";
                productMatched = true;
            }
            else if (lowerMsg.Contains("quần") || lowerMsg.Contains("pants") || lowerMsg.Contains("short") || lowerMsg.Contains("jeans") || lowerMsg.Contains("cargo"))
            {
                query = query.Where(p => p.Category.Name.Contains("Pants") || p.Category.Name.Contains("Quần") || p.Name.Contains("quần") || p.Name.Contains("Short") || p.Name.Contains("Jean") || p.Name.Contains("Cargo"));
                filterDesc += "quần ";
                productMatched = true;
            }
            else if (lowerMsg.Contains("balo") || lowerMsg.Contains("túi") || lowerMsg.Contains("bag") || lowerMsg.Contains("phụ kiện"))
            {
                query = query.Where(p => p.Name.Contains("Balo") || p.Name.Contains("Túi") || p.Name.Contains("Bag") || p.Category.Name.Contains("Accessories"));
                filterDesc += "phụ kiện ";
                productMatched = true;
            }

            // Search by Color
            if (lowerMsg.Contains("đen") || lowerMsg.Contains("black"))
            {
                query = query.Where(p => p.ProductVariants.Any(v => v.AttributeColor.Name.Contains("Đen") || v.AttributeColor.Name.Contains("Black")));
                filterDesc += "màu đen ";
                productMatched = true;
            }
            else if (lowerMsg.Contains("trắng") || lowerMsg.Contains("white"))
            {
                query = query.Where(p => p.ProductVariants.Any(v => v.AttributeColor.Name.Contains("Trắng") || v.AttributeColor.Name.Contains("White")));
                filterDesc += "màu trắng ";
                productMatched = true;
            }
            else if (lowerMsg.Contains("đỏ") || lowerMsg.Contains("red"))
            {
                query = query.Where(p => p.ProductVariants.Any(v => v.AttributeColor.Name.Contains("Đỏ") || v.AttributeColor.Name.Contains("Red")));
                filterDesc += "màu đỏ ";
                productMatched = true;
            }
            else if (lowerMsg.Contains("xanh"))
            {
                query = query.Where(p => p.ProductVariants.Any(v => v.AttributeColor.Name.Contains("Xanh") || v.AttributeColor.Name.Contains("Blue") || v.AttributeColor.Name.Contains("Green")));
                filterDesc += "màu xanh ";
                productMatched = true;
            }

            // Search by Size
            if (lowerMsg.Contains("size s"))
            {
                query = query.Where(p => p.ProductVariants.Any(v => v.AttributeSize.Name == "S"));
                filterDesc += "size S ";
                productMatched = true;
            }
            else if (lowerMsg.Contains("size m"))
            {
                query = query.Where(p => p.ProductVariants.Any(v => v.AttributeSize.Name == "M"));
                filterDesc += "size M ";
                productMatched = true;
            }
            else if (lowerMsg.Contains("size l"))
            {
                query = query.Where(p => p.ProductVariants.Any(v => v.AttributeSize.Name == "L"));
                filterDesc += "size L ";
                productMatched = true;
            }
            else if (lowerMsg.Contains("size xl"))
            {
                query = query.Where(p => p.ProductVariants.Any(v => v.AttributeSize.Name == "XL"));
                filterDesc += "size XL ";
                productMatched = true;
            }

            // Search by Price limit
            if (lowerMsg.Contains("dưới") || lowerMsg.Contains("tầm") || lowerMsg.Contains("khoảng"))
            {
                if (lowerMsg.Contains("500k") || lowerMsg.Contains("500.000") || lowerMsg.Contains("500000"))
                {
                    query = query.Where(p => (p.DiscountPrice ?? p.Price) <= 500000);
                    filterDesc += "giá dưới 500k ";
                    productMatched = true;
                }
                else if (lowerMsg.Contains("300k") || lowerMsg.Contains("300.000") || lowerMsg.Contains("300000"))
                {
                    query = query.Where(p => (p.DiscountPrice ?? p.Price) <= 300000);
                    filterDesc += "giá dưới 300k ";
                    productMatched = true;
                }
                else if (lowerMsg.Contains("1tr") || lowerMsg.Contains("1 triệu") || lowerMsg.Contains("1.000.000") || lowerMsg.Contains("1000000"))
                {
                    query = query.Where(p => (p.DiscountPrice ?? p.Price) <= 1000000);
                    filterDesc += "giá dưới 1 triệu ";
                    productMatched = true;
                }
            }

            // Search by New / Sale status
            if (lowerMsg.Contains("mới") || lowerMsg.Contains("new") || lowerMsg.Contains("arrival"))
            {
                query = query.Where(p => p.IsNewArrival);
                filterDesc = "mới nhất " + filterDesc;
                productMatched = true;
            }
            else if (lowerMsg.Contains("sale") || lowerMsg.Contains("giảm giá") || lowerMsg.Contains("khuyến mãi"))
            {
                query = query.Where(p => p.DiscountPrice != null && p.DiscountPrice > 0);
                filterDesc = "đang sale " + filterDesc;
                productMatched = true;
            }

            // Fallback word search if no structured parameters found
            if (!productMatched)
            {
                string[] fillers = { "tìm", "mua", "giúp", "tôi", "cho", "mình", "có", "không", "xem", "cái", "chiếc", "đồ", "những", "một", "vài", "mẫu" };
                var searchWords = lowerMsg.Split(new[] { ' ', ',', '.', '?' }, StringSplitOptions.RemoveEmptyEntries)
                                          .Where(w => !fillers.Contains(w) && w.Length >= 2)
                                          .ToList();

                if (searchWords.Count > 0)
                {
                    query = query.Where(p => searchWords.Any(k => p.Name.Contains(k) || p.Category.Name.Contains(k)));
                    filterDesc = string.Join(" ", searchWords);
                    productMatched = true;
                }
            }

            if (productMatched)
            {
                var products = await query.Take(3).ToListAsync();

                if (products.Any())
                {
                    return Ok(new
                    {
                        content = $"{prefix}tôi vừa tìm được các sản phẩm {filterDesc}cực kỳ phù hợp với yêu cầu của bạn nè. Bạn nhấn vào sản phẩm để xem chi tiết và thêm vào giỏ nhé! 👇",
                        products = products.Select(p => new { p.Id, p.Name, Price = p.DiscountPrice ?? p.Price, p.Image }),
                        actions = new[] {
                            new { label = "XEM TẤT CẢ", type = "link", url = "/san-pham", text = "", icon = "search" }
                        }
                    });
                }
                else
                {
                    // If no match, show hot featured items as replacement suggestions
                    var featured = await _context.Products.Where(p => !p.IsDeleted && p.IsFeatured).Take(3).ToListAsync();
                    return Ok(new
                    {
                        content = $"{prefix}hiện tại cửa hàng chưa có mẫu {filterDesc}nào khớp hoàn toàn. Nhưng bạn có thể tham khảo các bộ sưu tập đang rất bán chạy tại Trapstar này nha! 👇",
                        products = featured.Select(p => new { p.Id, p.Name, Price = p.DiscountPrice ?? p.Price, p.Image }),
                        actions = new[] {
                            new { label = "BỘ SƯU TẬP MỚI", type = "link", url = "/san-pham", text = "", icon = "search" }
                        }
                    });
                }
            }

            // 9. FALLBACK RESPONSE
            string[] fallbacks = {
                $"{prefix}tôi chưa hiểu ý bạn lắm. 😅 Bạn có thể gõ rõ ràng hơn một chút không? Ví dụ như: 'Tìm áo hoodie đen', 'Xem giỏ hàng', 'Có voucher nào không?', hoặc 'Tư vấn phối đồ'. Tôi luôn sẵn sàng hỗ trợ!",
                $"Xin lỗi bạn, Trapstar AI chưa thể giải đáp câu hỏi này. Bạn có muốn xem qua các sản phẩm mới nhất đang được giới trẻ cực kỳ yêu thích không?",
                $"Dạ, bạn có thể nói rõ hơn một chút được không ạ? Ví dụ: gõ 'Phí ship', 'Đổi size thế nào', 'Xem đơn hàng của tôi' để tôi tra cứu nhanh giúp bạn nha."
            };
            string randomFallback = fallbacks[new Random().Next(fallbacks.Length)];

            return Ok(new
            {
                content = randomFallback,
                actions = new[] {
                    new { label = "BỘ SƯU TẬP MỚI", type = "link", url = "/san-pham", text = "", icon = "search" },
                    new { label = "TÌM MÃ GIẢM GIÁ", type = "suggest", url = "", text = "xem mã giảm giá", icon = "search" }
                }
            });
        }
    }
}
