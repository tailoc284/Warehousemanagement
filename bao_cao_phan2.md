# BÁO CÁO ĐỒ ÁN TỐT NGHIỆP
## HỆ THỐNG THƯƠNG MẠI ĐIỆN TỬ TRAPSTAR STORE
### Phần 2/3 – Chi tiết Backend & Sequence Diagrams

---

## CHƯƠNG 7: DANH SÁCH API ENDPOINTS TOÀN HỆ THỐNG

### 7.1. Module Người dùng (UsersController)

| Method | Endpoint | Mô tả | Auth |
|---|---|---|---|
| GET | /api/Users | Lấy danh sách user | |
| GET | /api/Users/{id} | Lấy thông tin user theo ID | |
| GET | /api/Users/profile | Xem hồ sơ user hiện tại | ✅ JWT |
| GET | /api/Users/trash | Danh sách user đã xóa mềm | |
| POST | /api/Users/login | Đăng nhập, nhận JWT token | |
| POST | /api/Users/register | Đăng ký tài khoản mới | |
| POST | /api/Users/forgot-password | Gửi OTP qua email | |
| POST | /api/Users/reset-password | Đặt lại mật khẩu bằng OTP | |
| PUT | /api/Users/{id} | Cập nhật thông tin user | |
| PUT | /api/Users/update-profile | Cập nhật hồ sơ cá nhân | ✅ JWT |
| PUT | /api/Users/change-password | Đổi mật khẩu | ✅ JWT |
| PUT | /api/Users/{id}/restore | Khôi phục user đã xóa | |
| DELETE | /api/Users/{id} | Xóa mềm user | |
| DELETE | /api/Users/{id}/force | Xóa vĩnh viễn user | |

### 7.2. Module Sản phẩm (ProductsController)

| Method | Endpoint | Mô tả | Query Params |
|---|---|---|---|
| GET | /api/Products | Lấy danh sách có filter+page | category, size, color, minPrice, maxPrice, keyword, sort, page, pageSize |
| GET | /api/Products/{id} | Chi tiết sản phẩm + variants | |
| GET | /api/Products/{id}/related | Sản phẩm liên quan cùng danh mục | |
| GET | /api/Products/trash | Sản phẩm đã xóa mềm | |
| GET | /api/Products/export | Xuất Excel danh sách sản phẩm | |
| POST | /api/Products | Thêm sản phẩm mới | |
| PUT | /api/Products/{id} | Cập nhật sản phẩm | |
| PUT | /api/Products/{id}/restore | Khôi phục sản phẩm | |
| DELETE | /api/Products/{id} | Xóa mềm sản phẩm | |
| DELETE | /api/Products/{id}/force | Xóa vĩnh viễn | |

### 7.3. Module Đơn hàng (OrdersController)

| Method | Endpoint | Mô tả |
|---|---|---|
| GET | /api/Orders | Danh sách tất cả đơn hàng |
| GET | /api/Orders/{id} | Chi tiết đơn hàng |
| GET | /api/Orders/trash | Đơn hàng đã xóa mềm |
| POST | /api/Orders | Tạo đơn hàng mới |
| PUT | /api/Orders/{id} | Cập nhật đơn hàng |
| PUT | /api/Orders/{id}/cancel | Hủy đơn hàng |
| PUT | /api/Orders/{id}/payment-status | Cập nhật trạng thái thanh toán |
| PUT | /api/Orders/{id}/restore | Khôi phục đơn đã xóa |
| DELETE | /api/Orders/{id} | Xóa mềm đơn hàng |
| DELETE | /api/Orders/{id}/force | Xóa vĩnh viễn |

### 7.4. Các Module khác

| Module | Endpoints chính |
|---|---|
| CartItems | /api/CartItems/my-cart, /add, /{id}/update-quantity, /{id} (DELETE) |
| Dashboard | /api/Dashboard/stats?startDate=&endDate=, /export |
| VNPay | /api/VNPay/create-payment-url/{id}, /ipn |
| GHN | /api/Ghn/provinces, /districts/{id}, /wards/{id}, /fee |
| FlashSale | /api/FlashSale/active, POST /api/FlashSale |
| Coupons | /api/Coupons, /validate/{code}, /active |
| AiChat | POST /api/AiChat |
| Banners | /api/Banners (CRUD) |
| Categories | /api/Categories (CRUD + Trash) |
| Suppliers | /api/Suppliers (CRUD + Trash) |
| Reviews | /api/Reviews (CRUD) |
| WishlistItems | /api/WishlistItems (CRUD) |
| Contacts | /api/Contacts (CRUD) |
| Roles | /api/Roles (CRUD) |
| FileUpload | /api/FileUpload |
| AttributeColors | /api/AttributeColors (CRUD) |
| AttributeSizes | /api/AttributeSizes (CRUD) |

---

## CHƯƠNG 8: SƠ ĐỒ TUẦN TỰ – CÁC LUỒNG CHÍNH

### 8.1. Luồng Đăng nhập & Xác thực JWT

```mermaid
sequenceDiagram
    participant KH as 👤 Khách hàng
    participant FE as FE Next.js
    participant BE as Backend API
    participant DB as SQL Server

    KH->>FE: Nhập Username + Password
    FE->>BE: POST /api/Users/login
    BE->>DB: SELECT User WHERE Username=? AND Password=?
    
    alt Tài khoản hợp lệ
        DB-->>BE: Trả về User + Role
        BE->>BE: GenerateJwtToken(user)<br/>Claims: userId, username, role<br/>Expires: 7 ngày | HMAC-SHA256
        BE-->>FE: 200 OK { token, user }
        FE->>FE: Lưu token vào localStorage
        FE->>KH: Redirect → Trang chủ
    else Sai thông tin / Bị khóa
        DB-->>BE: null
        BE-->>FE: 401 Unauthorized
        FE->>KH: Hiển thị lỗi đăng nhập
    end

    Note over FE,BE: Các request tiếp theo đều gửi kèm<br/>Authorization: Bearer {token}
```

### 8.2. Luồng Quên mật khẩu – OTP Email

```mermaid
sequenceDiagram
    participant KH as 👤 Khách hàng
    participant FE as FE Next.js
    participant BE as Backend API
    participant Cache as Memory Cache
    participant Email as Gmail SMTP
    participant DB as SQL Server

    KH->>FE: Nhập Email cần khôi phục
    FE->>BE: POST /api/Users/forgot-password
    BE->>DB: SELECT User WHERE Email = ?
    
    alt Email tồn tại
        BE->>BE: Random OTP 6 chữ số
        BE->>Cache: Lưu OTP với TTL 5 phút<br/>Key: email | Value: {otp, expiresAt}
        BE->>Email: SendEmailAsync(toEmail, subject, htmlBody)
        Email-->>KH: Email chứa mã OTP
        BE-->>FE: 200 OK "OTP đã được gửi"
        
        KH->>FE: Nhập OTP nhận được
        FE->>BE: POST /api/Users/reset-password {email, otp, newPass}
        BE->>Cache: Lấy OTP theo email
        
        alt OTP hợp lệ và chưa hết hạn
            BE->>DB: UPDATE User SET Password = newPassword
            BE->>Cache: Xóa OTP khỏi cache
            BE-->>FE: 200 OK "Đặt lại mật khẩu thành công"
            FE->>KH: Redirect → Trang đăng nhập
        else OTP sai hoặc hết hạn
            BE-->>FE: 400 BadRequest
            FE->>KH: Hiển thị lỗi OTP không hợp lệ
        end
    else Email không tồn tại
        BE-->>FE: 404 Not Found
    end
```

### 8.3. Luồng Tạo Đơn Hàng Hoàn Chỉnh

```mermaid
sequenceDiagram
    participant KH as 👤 Khách hàng
    participant FE as FE Next.js
    participant BE as Backend API
    participant Redis as Redis
    participant DB as SQL Server
    participant Email as Gmail SMTP
    participant Hub as SignalR Hub

    KH->>FE: Bấm "Đặt hàng"
    FE->>BE: POST /api/Orders {userId, items[], couponCode, shippingZoneId, paymentMethod}
    
    BE->>BE: Validate ModelState
    
    loop Mỗi item trong đơn
        BE->>DB: Kiểm tra ProductVariant tồn tại?
        
        BE->>DB: Kiểm tra FlashSale đang active?
        alt Sản phẩm đang Flash Sale
            BE->>Redis: DECREMENT flashsale_stock_{id}
            alt Còn hàng (remaining >= 0)
                BE->>DB: Trừ StockQuantity Flash Sale
            else Hết hàng (remaining < 0)
                BE-->>FE: 400 "Flash Sale đã hết hàng"
            end
        end
    end
    
    alt Có mã giảm giá
        BE->>DB: SELECT Coupon WHERE Code = ?
        BE->>DB: UPDATE Coupon SET UsedCount++
    end
    
    BE->>DB: SELECT ShippingZone → Tính phí vận chuyển
    BE->>DB: INSERT Order + OrderDetails
    
    alt Gửi email xác nhận
        BE->>DB: SELECT User.Email
        BE->>Email: Gửi email biên lai HTML
    end
    
    BE->>Hub: Clients.All.SendAsync("ReceiveNotification", "Đơn hàng mới #id")
    Hub-->>FEAdmin: Push thông báo real-time
    
    BE-->>FE: 200 OK { id, message }
    FE->>KH: Hiển thị trang xác nhận đặt hàng
```

### 8.4. Luồng Tích hợp GHN – Tính phí ship

```mermaid
sequenceDiagram
    participant KH as 👤 Khách hàng
    participant FE as FE Next.js
    participant BE as Backend API
    participant GHN as GHN API Server

    KH->>FE: Vào trang Thanh toán
    FE->>BE: GET /api/Ghn/provinces
    BE->>GHN: GET /master-data/province (Token header)
    GHN-->>BE: Danh sách 63 tỉnh thành
    BE-->>FE: JSON provinces[]
    FE->>KH: Render dropdown Tỉnh/Thành phố

    KH->>FE: Chọn Tỉnh/Thành (provinceId)
    FE->>BE: GET /api/Ghn/districts/{provinceId}
    BE->>GHN: GET /master-data/district?province_id={id}
    GHN-->>BE: Danh sách Quận/Huyện
    BE-->>FE: JSON districts[]
    FE->>KH: Render dropdown Quận/Huyện

    KH->>FE: Chọn Quận (districtId)
    FE->>BE: GET /api/Ghn/wards/{districtId}
    GHN-->>BE: Danh sách Phường/Xã
    BE-->>FE: JSON wards[]
    FE->>KH: Render dropdown Phường/Xã

    KH->>FE: Chọn Phường (wardCode) xong
    FE->>BE: GET /api/Ghn/fee?toDistrictId={}&toWardCode={}
    BE->>GHN: POST /v2/shipping-order/fee {weight, dimensions, to_district, to_ward}
    GHN-->>BE: { data: { total: 25000 } }
    BE-->>FE: { fee: 25000 }
    FE->>KH: Hiển thị "Phí giao hàng: 25.000₫"
```

### 8.5. Luồng AI Chatbot

```mermaid
flowchart TD
    Start(["👤 Khách gửi tin nhắn"])
    Parse["Lowercase + Trim message"]
    
    G1{"Chào hỏi?\nhi/hello/xin chào"}
    G2{"Hỏi về ship?\ngiao hàng/freeship"}
    G3{"Hỏi đổi trả?\nbảo hành/lỗi"}
    G4{"Hỏi tư vấn?\nphối đồ/outfit"}
    G5{"Hỏi voucher?\nmã giảm giá"}
    G6{"Hỏi Flash Sale?\nsale/giảm giá"}
    G7{"Hỏi giỏ hàng?\ncart/giỏ"}
    G8{"Hỏi đơn hàng?\norder/trạng thái"}
    G9{"Hỏi địa chỉ?\ncửa hàng/store"}
    
    DB_Coupon[("Query Coupons\nActive từ DB")]
    DB_Sale[("Query Products\nDiscountPrice từ DB")]
    DB_Cart[("Query CartItems\ntheo UserId")]
    DB_Order[("Query Orders\ntheo UserId")]
    DB_Product[("Query Products\ntheo keyword/filter")]
    
    R1["Trả lời chào + Quick Actions"]
    R2["Tư vấn phí ship, freeship 500k"]
    R3["Tư vấn chính sách 7 ngày"]
    R4["Gợi ý outfit Streetwear"]
    R5["Hiển thị danh sách Coupons"]
    R6["Hiển thị sản phẩm Sale"]
    R7["Hiển thị giỏ hàng + tổng tiền"]
    R8["Hiển thị 3 đơn gần nhất"]
    R9["Địa chỉ các chi nhánh"]
    
    Search["Tìm sản phẩm theo:\n- Category (giày/hoodie/quần)\n- Màu (đen/trắng/đỏ)\n- Size (S/M/L/XL)\n- Giá (dưới 500k)"]
    Fallback["Trả lời Fallback ngẫu nhiên\n+ Gợi ý Quick Actions"]
    
    Start --> Parse
    Parse --> G1
    G1 -->|Có| R1
    G1 -->|Không| G2
    G2 -->|Có| R2
    G2 -->|Không| G3
    G3 -->|Có| R3
    G3 -->|Không| G4
    G4 -->|Có| R4
    G4 -->|Không| G5
    G5 -->|Có| DB_Coupon --> R5
    G5 -->|Không| G6
    G6 -->|Có| DB_Sale --> R6
    G6 -->|Không| G7
    G7 -->|Có| DB_Cart --> R7
    G7 -->|Không| G8
    G8 -->|Có| DB_Order --> R8
    G8 -->|Không| G9
    G9 -->|Có| R9
    G9 -->|Không| Search
    Search --> DB_Product
    DB_Product -->|Có kết quả| R5
    DB_Product -->|Không khớp| Fallback
```

---

## CHƯƠNG 9: SƠ ĐỒ LUỒNG LIVE CHAT (SIGNALR)

```mermaid
sequenceDiagram
    participant KH as 👤 Khách hàng (FE User)
    participant Hub as ChatHub (SignalR)
    participant DB as SQL Server
    participant ADM as 👨‍💼 Admin (FE Admin)

    ADM->>Hub: JoinAdminGroup()
    Hub->>Hub: AddToGroup(connectionId, "Admins")
    Note over ADM,Hub: Admin đã tham gia nhóm "Admins"

    KH->>Hub: Connect() → OnConnectedAsync
    KH->>Hub: SendMessageToAdmin(clientId, customerName, message)
    Hub->>DB: Kiểm tra/Tạo ChatSession theo clientId
    Hub->>DB: Lưu ChatMessage {Sender="Customer", Message, Timestamp}
    Hub->>ADM: Clients.Group("Admins").ReceiveMessageFromCustomer(...)
    Hub->>KH: Clients.Caller.MessageSent(message, timestamp)

    ADM->>Hub: SendMessageToCustomer(clientId, message)
    Hub->>DB: Lưu ChatMessage {Sender="Admin", Message}
    Hub->>KH: Clients.All.ReceiveMessageFromAdmin(clientId, message)
    KH->>KH: Hiển thị tin nhắn từ Admin
```

---

*➡️ Xem tiếp Phần 3/3: Chi tiết chức năng Frontend Admin và Frontend Khách hàng*
