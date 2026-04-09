# BÁO CÁO ĐỒ ÁN TỐT NGHIỆP
## HỆ THỐNG THƯƠNG MẠI ĐIỆN TỬ TRAPSTAR STORE
### Phần 3/3 – Frontend Chi tiết & Kết luận

---

## CHƯƠNG 10: CẤU TRÚC THƯ MỤC DỰ ÁN

### 10.1. Cấu trúc Backend (ConnectDB)

```
ConnectDB/
├── Controllers/          # 28 API Controllers
│   ├── UsersController.cs        # Xác thực, JWT, OTP
│   ├── ProductsController.cs     # Sản phẩm + Cache
│   ├── OrdersController.cs       # Đơn hàng + SignalR
│   ├── DashboardController.cs    # Thống kê + Excel
│   ├── AiChatController.cs       # Chatbot AI (532 dòng)
│   ├── VNPayController.cs        # Cổng thanh toán
│   ├── FlashSaleController.cs    # Flash Sale + Redis
│   ├── GhnController.cs          # GHN Shipping API
│   ├── CartItemsController.cs    # Giỏ hàng
│   ├── CouponsController.cs      # Mã giảm giá
│   └── ... (18 controllers khác)
├── Models/               # 25 Entity Models (Code-First)
│   ├── User.cs, Product.cs, Order.cs, OrderDetail.cs
│   ├── ProductVariant.cs, CartItem.cs, FlashSale.cs
│   ├── Coupon.cs, ShippingZone.cs, ChatSession.cs
│   └── ...
├── Data/
│   └── AppDbContext.cs    # EF Core DbContext + Relationships
├── Services/             # 6 Business Services
│   ├── EmailService.cs    # SMTP Gmail
│   ├── GhnService.cs      # GHN API Integration
│   ├── VNPayService.cs    # VNPay + SHA512
│   ├── ShippingService.cs # Zone-based fee
│   ├── RedisService.cs    # Redis Operations
│   └── IEmailService.cs   # Interface
├── Hubs/                 # SignalR Hubs
│   ├── NotificationHub.cs # Đẩy thông báo đơn hàng
│   └── ChatHub.cs         # Live Chat 2 chiều
├── Migrations/           # EF Core Database Migrations
├── Program.cs            # Cấu hình DI, Middleware, Seeding
├── appsettings.json      # JWT, SMTP, GHN, VNPay config
└── Dockerfile            # Docker deployment
```

### 10.2. Cấu trúc Frontend Khách hàng (feuser - Next.js)

```
feuser/src/app/
├── (site)/               # Route Group chính
│   ├── page.js           # Trang chủ (Home)
│   ├── layout.js         # Layout chung + Navbar + Footer
│   ├── san-pham/         # Danh sách sản phẩm + Lọc
│   ├── outlet/           # Trang sản phẩm giảm giá
│   ├── gio-hang/         # Giỏ hàng
│   ├── thanh-toan/       # Trang thanh toán
│   ├── orders/           # Lịch sử đơn hàng
│   ├── profile/          # Hồ sơ cá nhân
│   ├── login/            # Đăng nhập
│   ├── register/         # Đăng ký
│   ├── forgot-password/  # Quên mật khẩu
│   ├── bai-viet/         # Blog / Tin tức
│   ├── gioi-thieu/       # Giới thiệu thương hiệu
│   ├── lien-he/          # Trang liên hệ
│   ├── tim-kiem/         # Kết quả tìm kiếm
│   ├── vnpay-mock/       # VNPay mock return
│   ├── payment-return/   # VNPay callback
│   └── collabs/          # Trang Collab
├── (dashboard)/          # Admin mini trên FE User
├── _components/          # Shared Components
│   ├── ChatBox.js        # Widget Chatbot AI (38KB!)
│   ├── ProductSale.js    # Component sản phẩm sale
│   ├── Slider.js         # Swiper Banner
│   └── ...
└── api/                  # Next.js API Routes
```

### 10.3. Cấu trúc Frontend Admin (elegent-v1.0.1 - React+Vite)

```
elegent-v1.0.1/src/
├── pages/
│   ├── home/
│   │   └── Sales.tsx         # Dashboard Analytics
│   ├── management/           # 23 trang quản lý
│   │   ├── Products.tsx      # Quản lý sản phẩm (16KB)
│   │   ├── Orders.tsx        # Quản lý đơn hàng (15KB)
│   │   ├── ProductVariants.tsx  # Biến thể sản phẩm (13KB)
│   │   ├── Inventory.tsx     # Quản lý kho (9KB)
│   │   ├── Coupons.tsx       # Mã giảm giá (9KB)
│   │   ├── LiveChat.tsx      # Live Chat Console (8KB)
│   │   ├── Users.tsx         # Quản lý user (9KB)
│   │   └── ... (Trash pages cho từng module)
│   ├── authentication/
│   │   ├── Login.tsx, SignUp.tsx
│   │   ├── ForgotPassword.tsx, ResetPassword.tsx
│   └── errors/Error404.tsx
├── components/sections/dashboard/Home/Sales/
│   ├── Revenue/Revenue.tsx        # Biểu đồ doanh thu
│   ├── TopSellingProduct/         # Top 5 bán chạy
│   ├── SaleInfoSection/           # Thẻ KPI
│   ├── WebsiteVisitors/           # Thống kê lượt xem
│   ├── NewCustomers/              # Khách hàng mới
│   ├── BuyersProfile/             # Profile người mua
│   └── LiveClock.tsx              # Đồng hồ thời gian thực
├── routes/router.tsx              # React Router v6 config
├── theme/colors.ts                # Bảng màu MUI custom
└── main.tsx                       # Entry point
```

---

## CHƯƠNG 11: CHI TIẾT CHỨC NĂNG FRONTEND KHÁCH HÀNG

### 11.1. Sơ đồ Navigation Frontend User

```mermaid
graph TD
    Home["🏠 Trang chủ (/)"]
    Home --> Banner["Banner Slider"]
    Home --> NewArr["Sản phẩm mới"]
    Home --> Flash["⚡ Flash Sale Widget\nĐếm ngược thời gian"]
    Home --> Featured["Sản phẩm nổi bật"]
    Home --> Blog["Bài viết mới"]

    Nav["🔝 Navbar (Cố định)"]
    Nav --> Search["🔍 Tìm kiếm (/tim-kiem)"]
    Nav --> CartIcon["🛒 Giỏ hàng (/gio-hang)"]
    Nav --> UserMenu["👤 Tài khoản"]
    Nav --> ChatWidget["💬 Chatbox cố định"]

    Catalog["📦 Sản phẩm (/san-pham)"]
    Catalog --> FilterSidebar["Sidebar Bộ lọc\n- Danh mục\n- Giá Min-Max\n- Size\n- Màu sắc\n- Sắp xếp"]
    Catalog --> ProductGrid["Grid sản phẩm\n(12 sp/trang)"]
    ProductGrid --> Pagination["Phân trang"]
    ProductGrid --> ProductCard["Card sản phẩm\n- Ảnh\n- Tên/Giá\n- Badge Sale"]
    ProductCard --> Detail["📋 Chi tiết sản phẩm"]
    Detail --> Gallery["Thư viện ảnh"]
    Detail --> VariantPicker["Chọn Màu + Size"]
    Detail --> AddCart["Thêm vào giỏ"]
    Detail --> Related["Sản phẩm liên quan"]
    Detail --> Reviews["⭐ Đánh giá"]

    Cart["🛒 Giỏ hàng (/gio-hang)"]
    Cart --> CartList["Danh sách sản phẩm"]
    Cart --> UpdateQty["Cập nhật số lượng"]
    Cart --> RemoveItem["Xóa sản phẩm"]
    Cart --> CartTotal["Tổng tiền"]
    Cart --> CheckoutBtn["→ Thanh toán"]

    Checkout["💳 Thanh toán (/thanh-toan)"]
    Checkout --> AddressGHN["📍 Chọn địa chỉ\n(Tỉnh→Quận→Phường)"]
    Checkout --> CouponInput["🏷️ Nhập mã giảm giá"]
    Checkout --> ShipFee["Phí vận chuyển"]
    Checkout --> PayMethod["COD / VNPay"]
    Checkout --> PlaceOrder["Đặt hàng"]
```

### 11.2. Tính năng Chi tiết của FE User

**Trang chủ (page.js):**
- Slider ảnh banner tự động chạy sử dụng thư viện `Swiper.js`
- Section "Flash Sale" hiển thị đồng hồ đếm ngược đến thời điểm kết thúc sale
- Gọi API `/api/FlashSale/active` để kiểm tra Flash Sale đang chạy

**ChatBox.js (38KB – Component lớn nhất):**
- Widget chat nổi cố định góc phải màn hình, có thể thu/mở
- Kết nối SignalR WebSocket tới `/chatHub`
- Gửi tin nhắn → nhận phản hồi từ AI chatbot (`/api/AiChat`)
- Nếu Admin online → có thể chat trực tiếp với Admin
- Hỗ trợ hiển thị card sản phẩm inline trong tin nhắn
- Quick action buttons để người dùng thao tác nhanh

**Trang Thanh toán (/thanh-toan):**
- Form địa chỉ 3 tầng (Province → District → Ward) load động từ GHN API
- Tự động tính và hiển thị phí vận chuyển khi chọn xong địa chỉ
- Validate coupon theo thời gian thực khi nhập mã
- Hỗ trợ nhập **nhiều mã giảm giá** (ngăn cách bởi dấu phẩy)
- Redirect sang VNPay khi chọn thanh toán online

---

## CHƯƠNG 12: CHI TIẾT CHỨC NĂNG FRONTEND ADMIN

### 12.1. Sơ đồ Navigation Frontend Admin

```mermaid
graph LR
    Login["🔐 Đăng nhập Admin"]
    Login --> Dashboard

    subgraph Main["Main Layout"]
        Sidebar["📌 Sidebar\nNavigation"]
        Dashboard["📊 Dashboard\n(Sales.tsx)"]
    end

    Sidebar --> Dashboard
    Sidebar --> Products["📦 Sản phẩm"]
    Sidebar --> Categories["🏷️ Danh mục"]
    Sidebar --> Suppliers["🏭 Nhà cung cấp"]
    Sidebar --> Variants["🎨 Biến thể SP"]
    Sidebar --> Inventory["📋 Kho hàng"]
    Sidebar --> Orders["🛒 Đơn hàng"]
    Sidebar --> Users["👥 Người dùng"]
    Sidebar --> Roles["🔑 Phân quyền"]
    Sidebar --> Coupons["🏷️ Mã giảm giá"]
    Sidebar --> Banners["🖼️ Banners"]
    Sidebar --> Carts["🛍️ Giỏ hàng"]
    Sidebar --> Contacts["📧 Liên hệ"]
    Sidebar --> Colors["🎨 Màu sắc"]
    Sidebar --> Sizes["📏 Kích cỡ"]
    Sidebar --> Chat["💬 Live Chat"]
    Sidebar --> Trash["🗑️ Thùng rác"]

    Dashboard --> KPI["KPI Cards\nDoanh thu / Đơn / SP / User"]
    Dashboard --> Chart["Biểu đồ\nDoanh thu 7 ngày"]
    Dashboard --> Filter["Lọc theo khoảng ngày"]
    Dashboard --> Export["📥 Xuất Excel"]
    Dashboard --> LowStock["⚠️ Low Stock Alert"]
    Dashboard --> TopSell["🏆 Top Selling"]
    Dashboard --> RecentOrders["📋 Đơn hàng gần đây"]
    Dashboard --> LiveClock["🕐 Đồng hồ thực"]
```

### 12.2. Module Dashboard (Sales.tsx)

Dashboard Admin là màn hình đầu tiên Admin nhìn thấy sau khi đăng nhập, hiển thị toàn cảnh hoạt động kinh doanh:

**Các thẻ KPI (SaleInfoCards):**
- Tổng doanh thu (chỉ tính đơn đã thanh toán - PaymentStatus = "Paid")
- Tổng số đơn hàng
- Tổng số sản phẩm
- Tổng số khách hàng

**Bộ lọc thời gian:**
- Admin chọn "Từ ngày" và "Đến ngày" → Toàn bộ số liệu cập nhật theo khoảng thời gian đó
- Biểu đồ ECharts vẽ theo từng ngày trong khoảng lọc

**Xuất báo cáo Excel:** Kích nút "Export Report" → Tải về file `.xlsx` với 3 sheet:
1. **Summary:** Tóm tắt tổng quan (doanh thu, đơn, sản phẩm, user)
2. **Top Selling Products:** Top 10 sản phẩm bán chạy nhất
3. **Low Stock Alerts:** Danh sách sản phẩm sắp hết hàng

### 12.3. Module Quản lý Sản phẩm (Products.tsx – 16KB)

```mermaid
stateDiagram-v2
    [*] --> DanhSach : Vào trang Products
    DanhSach --> ThemMoi : Bấm "Thêm sản phẩm"
    DanhSach --> ChinhSua : Bấm icon Edit
    DanhSach --> XoaMem : Bấm icon Delete
    DanhSach --> XuatExcel : Bấm Export
    ThemMoi --> Form : Mở Form dialog
    ChinhSua --> Form : Mở Form dialog điền sẵn
    Form --> LuuDB : Gọi POST/PUT API
    LuuDB --> InvalidateCache : Xóa cache sản phẩm
    InvalidateCache --> DanhSach : Reload danh sách
    XoaMem --> ThungRac : IsDeleted = true
    ThungRac --> KhoiPhuc : Restore
    ThungRac --> XoaVinhVien : Force Delete
    KhoiPhuc --> DanhSach
```

**Tính năng nổi bật:**
- Tìm kiếm inline theo tên sản phẩm, SKU
- Upload ảnh sản phẩm qua `/api/FileUpload`
- Hiển thị ảnh thumbnail ngay trong bảng danh sách
- Phân trang client-side

### 12.4. Module Quản lý Đơn hàng (Orders.tsx – 15KB)

Đây là module quan trọng nhất với Admin:

**Vòng đời trạng thái đơn hàng:**

```mermaid
stateDiagram-v2
    [*] --> Pending : Khách đặt hàng
    Pending --> Confirmed : Admin xác nhận
    Pending --> Cancelled : Khách/Admin hủy
    Confirmed --> Shipping : Admin giao cho vận chuyển
    Confirmed --> Cancelled : Admin hủy
    Shipping --> Completed : Giao hàng thành công
    Completed --> [*]
    Cancelled --> [*]

    note right of Confirmed
        Gửi email tự động
        "Đơn hàng đã xác nhận"
    end note

    note right of Shipping
        Gửi email tự động
        "Đơn hàng đang vận chuyển"
    end note

    note right of Completed
        Gửi email tự động
        "Giao hàng thành công"
    end note
```

**Trạng thái Thanh toán:**
- `Pending` → Chưa thanh toán (COD đang chờ)
- `Paid` → Đã thanh toán (VNPay thành công)
- `Failed` → Thanh toán thất bại

### 12.5. Module Live Chat (LiveChat.tsx)

```mermaid
graph LR
    subgraph Admin["👨‍💼 Admin Console"]
        SessionList["Danh sách\nPhiên chat"]
        ChatWindow["Cửa sổ\nchat"]
        InputBox["Ô nhập\ntin nhắn"]
    end

    subgraph WS["SignalR /chatHub"]
        JoinGroup["JoinAdminGroup()"]
        Receive["ReceiveMessageFromCustomer"]
        Send["SendMessageToCustomer()"]
    end

    subgraph Customer["👤 Khách hàng"]
        ChatBox["ChatBox Widget"]
    end

    Admin --> JoinGroup
    ChatBox -- "SendMessageToAdmin()" --> WS
    WS -- "Notify" --> SessionList
    Admin --> ChatWindow
    ChatWindow --> InputBox
    InputBox --> Send
    Send --> ChatBox
```

---

## CHƯƠNG 13: BẢNG TỔNG KẾT CÔNG NGHỆ VÀ THƯ VIỆN

| Hạng mục | Công nghệ / Thư viện | Phiên bản | Mục đích sử dụng |
|---|---|---|---|
| **Backend Framework** | ASP.NET Core | 8.0 | Web API chính |
| **Ngôn ngữ Backend** | C# | 12 | Toàn bộ BE logic |
| **ORM** | Entity Framework Core | 8.0.25 | Code-First DB |
| **Database** | SQL Server | Express | Lưu trữ dữ liệu |
| **Cache Layer** | StackExchange.Redis | 2.13.17 | Flash Sale stock |
| **Cache in-memory** | IMemoryCache | Built-in | Cache sản phẩm |
| **Real-time** | Microsoft SignalR | Built-in | Chat + Notification |
| **Authentication** | JWT Bearer | 8.0.2 | Bảo mật API |
| **Excel Export** | ClosedXML | 0.105.0 | Báo cáo .xlsx |
| **API Docs** | Swashbuckle (Swagger) | 6.6.2 | API Documentation |
| **Email** | SmtpClient (.NET) | Built-in | OTP + Notify |
| **Container** | Docker | Latest | Deployment |
| **FE User Framework** | Next.js | 15.5.2 | SSR + App Router |
| **FE User Runtime** | React | 19.1.0 | UI |
| **FE User Styling** | Tailwind CSS | 4 | Responsive UI |
| **FE User Carousel** | Swiper | 11.2.10 | Banner/Slider |
| **FE User Payment** | vnpay (npm) | 2.5.0 | VNPay integration |
| **FE User PDF** | html2pdf.js | 0.14.0 | Xuất PDF đơn hàng |
| **FE User QR** | qrcode.react | 4.2.0 | QR Code VNPay |
| **FE Admin Framework** | React | 18.2.0 | Admin SPA |
| **FE Admin Build Tool** | Vite | 5.2.0 | Fast build |
| **FE Admin Language** | TypeScript | 5.2.2 | Type-safe |
| **FE Admin UI** | Material-UI (MUI) | 5.15.14 | Components |
| **FE Admin Charts** | ECharts | 5.5.0 | Data visualization |
| **FE Admin Router** | React Router DOM | 6.22.3 | SPA Routing |
| **FE Admin SignalR** | @microsoft/signalr | 10.0.0 | WebSocket client |
| **HTTP Client** | Axios | 1.x | Gọi API |
| **Payment 3rd** | VNPay Gateway | Sandbox | Thanh toán online |
| **Shipping 3rd** | GHN API | Production | Tính phí ship |

---

## CHƯƠNG 14: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

### 14.1. Kết quả đạt được

Đồ án đã xây dựng thành công một hệ thống thương mại điện tử hoàn chỉnh với đầy đủ các tính năng từ cơ bản đến nâng cao:

**Về mặt kỹ thuật:**
- Kiến trúc 3 phân hệ tách biệt, dễ mở rộng và bảo trì
- Áp dụng thành công các design pattern: Repository pattern (EF Core), Dependency Injection, Service Layer
- Giải quyết bài toán thực tế về concurrency trong Flash Sale bằng Redis Atomic Operations
- Tích hợp thực tế 3 dịch vụ bên thứ ba: VNPay, GHN, Gmail SMTP
- Xây dựng hệ thống Real-time Communication hai chiều (Chat + Notification) bằng SignalR

**Về mặt nghiệp vụ:**
- Đáp ứng đầy đủ quy trình mua hàng từ xem sản phẩm → chọn variant → thanh toán → theo dõi đơn hàng
- Hệ thống quản trị Admin toàn diện với thống kê, báo cáo, xuất Excel
- Trợ lý ảo AI Chatbot hỗ trợ khách hàng 24/7

### 14.2. Hướng phát triển trong tương lai

| Hướng | Nội dung cụ thể |
|---|---|
| **AI nâng cao** | Tích hợp OpenAI GPT API thay thế Chatbot rule-based |
| **Mobile App** | Phát triển ứng dụng React Native sử dụng lại Backend API |
| **Cloud Deploy** | Triển khai lên AWS/Azure với load balancer và auto-scaling |
| **Microservices** | Tách các service lớn (Order, Product, User) thành microservices độc lập |
| **Analytics** | Tích hợp Google Analytics và hệ thống BI (Business Intelligence) |
| **Security** | Hash password bằng BCrypt, thêm Rate Limiting, CAPTCHA |
| **Performance** | Áp dụng Elasticsearch cho tính năng tìm kiếm sản phẩm nâng cao |
| **CI/CD** | Thiết lập pipeline GitHub Actions tự động build, test, deploy |

---

## TÀI LIỆU THAM KHẢO

1. Microsoft Documentation – ASP.NET Core 8.0 Web API: https://docs.microsoft.com/aspnet/core
2. Entity Framework Core Documentation: https://docs.microsoft.com/ef/core
3. Next.js 15 Documentation – App Router: https://nextjs.org/docs
4. Material-UI v5 Documentation: https://mui.com
5. VNPay Payment Gateway Documentation: https://sandbox.vnpayment.vn/apis/docs
6. Giao Hàng Nhanh (GHN) API Documentation: https://api.ghn.vn/home/docs/detail
7. Microsoft SignalR Documentation: https://docs.microsoft.com/aspnet/core/signalr
8. StackExchange.Redis Documentation: https://stackexchange.github.io/StackExchange.Redis
9. ClosedXML Documentation: https://github.com/ClosedXML/ClosedXML
10. Swagger / OpenAPI Specification: https://swagger.io/docs
