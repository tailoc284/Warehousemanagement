# BÁO CÁO ĐỒ ÁN TỐT NGHIỆP
## HỆ THỐNG THƯƠNG MẠI ĐIỆN TỬ TRAPSTAR STORE
### Phần 1/3 – Tổng quan, Kiến trúc, ERD, Use Case

---

## CHƯƠNG 1: TỔNG QUAN HỆ THỐNG

Hệ thống **Trapstar Store** là nền tảng thương mại điện tử đầy đủ chức năng dành cho lĩnh vực bán lẻ thời trang Streetwear. Đây không đơn thuần là website bán hàng thông thường mà còn tích hợp nhiều công nghệ hiện đại như: thanh toán điện tử thực (VNPay), tính phí giao hàng thực (GHN API), chương trình Flash Sale chống Overselling dùng Redis, và trợ lý ảo AI Chatbot.

Hệ thống gồm **3 phân hệ** tách biệt hoàn toàn:

| Phân hệ | Công nghệ | Port | Mục đích |
|---|---|---|---|
| **Backend API** | ASP.NET Core 8 + SQL Server | 5175 | Xử lý nghiệp vụ, CSDL |
| **FE Khách hàng** | Next.js 15 + Tailwind CSS v4 | 3001 | Giao diện mua sắm |
| **FE Quản trị Admin** | React 18 + Vite + MUI v5 | 5173 | Giao diện quản lý |

---

## CHƯƠNG 2: SƠ ĐỒ KIẾN TRÚC TỔNG THỂ (4 TẦNG)

```mermaid
graph TB
    subgraph L1["🖥️ Tầng 1: Client Layer"]
        FEUser["FE Khách hàng\nNext.js 15 / Port 3001\nTailwind CSS v4"]
        FEAdmin["FE Admin Dashboard\nReact+Vite / Port 5173\nMaterial-UI v5 + ECharts"]
    end

    subgraph L2["⚙️ Tầng 2: API & Middleware"]
        API["ASP.NET Core 8 Web API\nPort 5175 | RESTful"]
        JWT["JWT Bearer\nHmacSHA256 | 7 ngày"]
        CORS["CORS Policy\nAllowAll"]
        Swagger["Swagger UI\nAPI Documentation"]
        Compress["Response Compression\nGzip"]
    end

    subgraph L3["🔧 Tầng 3: Business Services"]
        EmailSvc["EmailService\nSMTP Gmail | HTML Email"]
        GHNSvc["GhnService\nGiao Hàng Nhanh API"]
        VNPaySvc["VNPayService\nSHA512 Hash + IPN"]
        ShipSvc["ShippingService\nZone-based Calculation"]
        RedisSvc["RedisService\nAtomic Ops + Lua Script"]
        SignalR["SignalR WebSocket\n/notificationHub\n/chatHub"]
        MemCache["MemoryCache\nProducts Cache 5 phút"]
    end

    subgraph L4["🗄️ Tầng 4: Data Layer"]
        SQLDB[("SQL Server\nE_commerceDB_Net8\n20+ Tables")]
        Redis[("Redis In-Memory\nlocalhost:6379\nFlash Sale Stock")]
    end

    subgraph EXT["🌐 Third-party Services"]
        GHN["GHN API\nPhí ship thực tế"]
        VNPay["VNPay Sandbox\nThanh toán online"]
        Gmail["Gmail SMTP\nOTP + Xác nhận đơn"]
    end

    FEUser -- "Axios HTTP" --> API
    FEAdmin -- "Axios HTTP" --> API
    FEUser -- "SignalR WS" --> SignalR
    FEAdmin -- "SignalR WS" --> SignalR
    API --> JWT
    API --> CORS
    API --> Compress
    API --> MemCache
    API --> EmailSvc
    API --> GHNSvc
    API --> VNPaySvc
    API --> ShipSvc
    API --> RedisSvc
    API --> SQLDB
    RedisSvc --> Redis
    GHNSvc -- "HTTPS" --> GHN
    VNPaySvc -- "HTTPS" --> VNPay
    EmailSvc -- "SMTP:587" --> Gmail
```

---

## CHƯƠNG 3: SƠ ĐỒ CƠ SỞ DỮ LIỆU (ERD – Entity Relationship Diagram)

> **Ghi chú:** Hệ thống sử dụng chiến lược **Soft Delete** (cột `IsDeleted`) cho hầu hết các bảng chính, cho phép khôi phục dữ liệu đã xóa.

```mermaid
erDiagram
    Users {
        int Id PK
        string Username
        string Password
        string FullName
        string Email
        string PhoneNumber
        string Address
        string Gender
        datetime Birthday
        string AvatarUrl
        int RoleId FK
        bool IsDeleted
    }
    Roles {
        int Id PK
        string Name
    }
    Products {
        int Id PK
        string Name
        string SKU
        string Description
        decimal Price
        decimal DiscountPrice
        string Image
        int CategoryId FK
        int SupplierId FK
        bool IsNewArrival
        bool IsFeatured
        bool IsDeleted
        datetime CreatedAt
    }
    Categories {
        int Id PK
        string Name
        string Slug
        bool IsDeleted
    }
    Suppliers {
        int Id PK
        string Name
        string Email
        string Phone
        bool IsDeleted
    }
    ProductVariant {
        int Id PK
        int ProductId FK
        int ColorId FK
        int SizeId FK
        string SKU
        int TotalStock
        bool IsDeleted
    }
    AttributeColors {
        int Id PK
        string Name
        string HexCode
    }
    AttributeSizes {
        int Id PK
        string Name
    }
    ProductImage {
        int Id PK
        int ProductId FK
        string ImageUrl
    }
    CartItems {
        int Id PK
        int UserId FK
        int VariantId FK
        int Quantity
        datetime AddedDate
    }
    Orders {
        int Id PK
        int UserId FK
        datetime OrderDate
        string Status
        decimal TotalAmount
        decimal ShippingFee
        string PaymentMethod
        string PaymentStatus
        string CouponCode
        string ShippingAddress
        int ShippingZoneId FK
        bool IsDeleted
    }
    OrderDetails {
        int Id PK
        int OrderId FK
        int VariantId FK
        int Quantity
        decimal UnitPrice
    }
    FlashSales {
        int Id PK
        int ProductId FK
        decimal DiscountPercent
        int StockQuantity
        datetime StartTime
        datetime EndTime
        bool IsActive
    }
    Coupons {
        int Id PK
        string Code
        decimal DiscountAmount
        bool IsPercentage
        string CouponType
        decimal MinOrderValue
        decimal MaxDiscountAmount
        int UsageLimit
        int UsedCount
        int UserId FK
        datetime StartDate
        datetime EndDate
        bool IsActive
    }
    ShippingZones {
        int Id PK
        string Name
        decimal BaseCost
        double CostPerKm
        double DistanceKm
        decimal MaxCost
    }
    ChatSessions {
        int Id PK
        string ClientId
        string CustomerName
        bool IsActive
        datetime CreatedAt
    }
    ChatMessages {
        int Id PK
        int ChatSessionId FK
        string Sender
        string Message
        datetime Timestamp
    }
    Reviews {
        int Id PK
        int ProductId FK
        int UserId FK
        int Rating
        string Comment
        datetime CreatedAt
    }
    WishlistItems {
        int Id PK
        int UserId FK
        int ProductId FK
        datetime AddedDate
    }
    Inventory {
        int Id PK
        int ProductId FK
        int Quantity
        string Note
        datetime UpdatedAt
    }

    Users }o--|| Roles : "thuộc vai trò"
    Users ||--o{ Orders : "đặt hàng"
    Users ||--o{ CartItems : "có trong giỏ"
    Users ||--o{ WishlistItems : "yêu thích"
    Users ||--o{ Reviews : "viết đánh giá"
    Products }o--|| Categories : "thuộc danh mục"
    Products }o--|| Suppliers : "từ nhà cung cấp"
    Products ||--o{ ProductVariant : "có biến thể"
    Products ||--o{ ProductImage : "có hình ảnh"
    Products ||--o{ FlashSales : "tham gia sale"
    Products ||--o{ Reviews : "được đánh giá"
    Products ||--o{ WishlistItems : "được thêm vào WL"
    Products ||--o{ Inventory : "theo dõi kho"
    ProductVariant }o--|| AttributeColors : "có màu"
    ProductVariant }o--|| AttributeSizes : "có size"
    ProductVariant ||--o{ CartItems : "item trong giỏ"
    ProductVariant ||--o{ OrderDetails : "item trong đơn"
    Orders ||--o{ OrderDetails : "gồm chi tiết"
    Orders }o--|| ShippingZones : "giao tới vùng"
    ChatSessions ||--o{ ChatMessages : "chứa tin nhắn"
```

---

## CHƯƠNG 4: SƠ ĐỒ USE CASE

### 4.1. Use Case tổng thể toàn hệ thống

```mermaid
graph LR
    CUS(["👤 Khách hàng"])
    ADM(["👨‍💼 Admin"])

    subgraph AUTH["🔐 Xác thực"]
        U1["Đăng ký"]
        U2["Đăng nhập / JWT"]
        U3["Quên mật khẩu OTP"]
        U4["Đổi mật khẩu"]
        U5["Cập nhật hồ sơ"]
    end

    subgraph SHOP["🛍️ Mua sắm"]
        U6["Xem sản phẩm"]
        U7["Lọc: giá/size/màu/danh mục"]
        U8["Chi tiết + chọn variant"]
        U9["Thêm giỏ hàng"]
        U10["Yêu thích sản phẩm"]
    end

    subgraph CHECKOUT["💳 Thanh toán"]
        U11["Xem giỏ hàng"]
        U12["Chọn địa chỉ GHN"]
        U13["Áp mã giảm giá"]
        U14["COD / VNPay"]
        U15["Xem lịch sử đơn"]
        U16["Hủy đơn hàng"]
    end

    subgraph INTERACT["💬 Tương tác"]
        U17["Chat AI Chatbot"]
        U18["Chat Live Admin"]
        U19["Viết đánh giá"]
        U20["Xem Blog"]
    end

    subgraph ADMIN_DASH["📊 Dashboard"]
        A1["Thống kê doanh thu"]
        A2["Biểu đồ ECharts"]
        A3["Xuất Excel báo cáo"]
        A4["Low Stock Alert"]
        A5["Top sản phẩm bán chạy"]
    end

    subgraph ADMIN_MGMT["⚙️ Quản lý"]
        A6["CRUD Sản phẩm + Biến thể"]
        A7["CRUD Danh mục / NCC"]
        A8["Quản lý Kho hàng"]
        A9["Xử lý Đơn hàng"]
        A10["Quản lý Người dùng & Role"]
        A11["Mã giảm giá + Flash Sale"]
        A12["Banner / Blog"]
        A13["Thùng rác (Restore/Force)"]
        A14["Live Chat Console"]
        A15["Thông báo đơn mới SignalR"]
    end

    CUS --> AUTH
    CUS --> SHOP
    CUS --> CHECKOUT
    CUS --> INTERACT
    ADM --> ADMIN_DASH
    ADM --> ADMIN_MGMT
```

---

## CHƯƠNG 5: SƠ ĐỒ LUỒNG DỮ LIỆU – THANH TOÁN VNPAY

```mermaid
sequenceDiagram
    participant KH as 👤 Khách hàng
    participant FE as FE Next.js
    participant BE as Backend API
    participant VNPay as 🏦 VNPay Gateway
    participant DB as SQL Server

    KH->>FE: Chọn "Thanh toán VNPay"
    FE->>BE: POST /api/Orders (tạo đơn)
    BE->>DB: Lưu đơn, Status=Pending
    BE-->>FE: Trả về orderId
    FE->>BE: POST /api/VNPay/create-payment-url/{orderId}
    BE->>BE: Tạo URL + HMAC-SHA512 hash
    BE-->>FE: Trả về VNPay URL
    FE->>KH: Redirect tới VNPay
    KH->>VNPay: Nhập thẻ / QR
    VNPay->>BE: IPN callback GET /api/VNPay/ipn
    BE->>BE: ValidateSignature (SHA512)
    alt Thanh toán thành công
        BE->>DB: PaymentStatus=Paid, Status=Confirmed
        BE-->>VNPay: RspCode=00 OK
    else Thanh toán thất bại
        BE->>DB: PaymentStatus=Failed, Status=Cancelled
        BE-->>VNPay: RspCode xử lý
    end
    VNPay->>FE: Redirect ReturnUrl
    FE->>KH: Hiển thị kết quả
```

---

## CHƯƠNG 6: SƠ ĐỒ LUỒNG FLASH SALE + REDIS

```mermaid
sequenceDiagram
    participant KH as 👤 Khách hàng
    participant BE as Backend API
    participant Redis as 🔴 Redis
    participant DB as SQL Server

    Note over Redis: Key: flashsale_stock_{id}<br/>Value: 100 (số lượng)

    KH->>BE: POST /api/Orders (có sp Flash Sale)
    BE->>DB: Kiểm tra FlashSale còn hiệu lực?
    DB-->>BE: Có! FlashSale đang active

    BE->>Redis: DECREMENT flashsale_stock_{id}
    Redis-->>BE: Trả về giá trị còn lại

    alt Còn hàng (remaining >= 0)
        BE->>DB: Trừ StockQuantity trong DB
        BE->>DB: Lưu Order thành công
        BE-->>KH: 200 OK - Đặt hàng thành công
    else Hết hàng (remaining < 0)
        BE->>Redis: Giá trị âm, hết hàng
        BE-->>KH: 400 - Sản phẩm Flash Sale đã hết hàng!
    end
```

---

*➡️ Xem tiếp Phần 2/3: Chi tiết chức năng Backend, Sequence Diagrams các module chính*
*➡️ Xem tiếp Phần 3/3: Chi tiết chức năng Frontend Admin và Frontend Khách hàng*
