# Phân Tích Admin Dashboard - Bảng Vật Lý

## 1. BẢNG VẬT LÝ (Physical Tables)

### 1.1 Bảng `Users`
| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|-------|
| Id | INT | PK, Identity | Khóa chính |
| Username | NVARCHAR(MAX) | NOT NULL | Tên đăng nhập |
| Email | NVARCHAR(MAX) | NOT NULL | Email |
| Password | NVARCHAR(MAX) | NOT NULL | Mật khẩu (hash) |
| FullName | NVARCHAR(255) | NULL | Họ tên đầy đủ |
| PhoneNumber | NVARCHAR(20) | NULL | Số điện thoại |
| Address | NVARCHAR(500) | NULL | Địa chỉ |
| Gender | NVARCHAR(MAX) | NULL | Giới tính |
| Birthday | DATETIME2 | NULL | Ngày sinh |
| AvatarUrl | NVARCHAR(MAX) | NULL | Ảnh đại diện |
| RoleId | INT | FK → Roles | Vai trò |
| IsDeleted | BIT | DEFAULT 0 | Soft Delete |
| CreatedAt | DATETIME2 | DEFAULT NOW | Ngày tạo |

### 1.2 Bảng `Roles`
| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|-------|
| Id | INT | PK, Identity | Khóa chính |
| Name | NVARCHAR(MAX) | NOT NULL | Tên vai trò (Admin/User) |
| IsDeleted | BIT | DEFAULT 0 | Soft Delete |

### 1.3 Bảng `Products`
| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|-------|
| Id | INT | PK, Identity | Khóa chính |
| Name | NVARCHAR(255) | NOT NULL | Tên sản phẩm |
| Image | NVARCHAR(MAX) | NULL | Ảnh đại diện |
| Price | DECIMAL(18,2) | NOT NULL | Giá gốc |
| DiscountPrice | DECIMAL(18,2) | NULL | Giá khuyến mãi |
| SKU | NVARCHAR(MAX) | NULL | Mã sản phẩm |
| Description | NVARCHAR(MAX) | NULL | Mô tả |
| Material | NVARCHAR(MAX) | NULL | Chất liệu |
| Fit | NVARCHAR(MAX) | NULL | Dáng (Oversize/Slim) |
| Slug | NVARCHAR(MAX) | NULL | URL SEO |
| IsNewArrival | BIT | DEFAULT 1 | Hàng mới |
| IsFeatured | BIT | DEFAULT 0 | Nổi bật |
| CategoryId | INT | FK → Categories | Danh mục |
| SupplierId | INT | FK → Suppliers | Nhà cung cấp |
| IsDeleted | BIT | DEFAULT 0 | Soft Delete |
| CreatedAt | DATETIME2 | DEFAULT NOW | Ngày tạo |

### 1.4 Bảng `Categories`
| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|-------|
| Id | INT | PK, Identity | Khóa chính |
| Name | NVARCHAR(MAX) | NOT NULL | Tên danh mục |
| Slug | NVARCHAR(MAX) | NULL | URL SEO |
| ImageUrl | NVARCHAR(MAX) | NULL | Ảnh danh mục |
| ParentCategoryId | INT | NULL | Danh mục cha |
| IsDeleted | BIT | DEFAULT 0 | Soft Delete |

### 1.5 Bảng `Suppliers`
| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|-------|
| Id | INT | PK, Identity | Khóa chính |
| Name | NVARCHAR(MAX) | NOT NULL | Tên NCC |
| Phone | NVARCHAR(MAX) | NOT NULL | Điện thoại |
| Email | NVARCHAR(MAX) | NOT NULL | Email |
| ContactPerson | NVARCHAR(MAX) | NOT NULL | Người liên hệ |
| Address | NVARCHAR(MAX) | NOT NULL | Địa chỉ |
| IsDeleted | BIT | DEFAULT 0 | Soft Delete |

### 1.6 Bảng `ProductVariants`
| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|-------|
| Id | INT | PK, Identity | Khóa chính |
| ProductId | INT | FK → Products | Sản phẩm |
| ColorId | INT | FK → AttributeColors | Màu sắc |
| SizeId | INT | FK → AttributeSizes | Kích cỡ |
| Image | NVARCHAR(MAX) | NULL | Ảnh biến thể |
| SKU | NVARCHAR(MAX) | NOT NULL | Mã biến thể |
| PriceOverride | DECIMAL(18,2) | NULL | Giá riêng biến thể |
| TotalStock | INT | NOT NULL | Tổng tồn kho |
| IsDeleted | BIT | DEFAULT 0 | Soft Delete |

### 1.7 Bảng `AttributeColors`
| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|-------|
| Id | INT | PK, Identity | Khóa chính |
| Name | NVARCHAR(50) | NOT NULL | Tên màu |
| HexCode | NVARCHAR(7) | NOT NULL | Mã màu hex |
| IsDeleted | BIT | DEFAULT 0 | Soft Delete |

### 1.8 Bảng `AttributeSizes`
| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|-------|
| Id | INT | PK, Identity | Khóa chính |
| Name | NVARCHAR(50) | NOT NULL | Tên size (S/M/L/XL) |
| IsDeleted | BIT | DEFAULT 0 | Soft Delete |

### 1.9 Bảng `Inventories`
| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|-------|
| Id | INT | PK, Identity | Khóa chính |
| VariantId | INT | FK → ProductVariants | Biến thể |
| Quantity | INT | NOT NULL | Số lượng nhập lô |
| ImportPrice | DECIMAL(18,2) | NOT NULL | Giá nhập |
| SupplierId | INT | NULL | Nhà cung cấp lô |
| Note | NVARCHAR(MAX) | NULL | Ghi chú lô |
| IsDeleted | BIT | DEFAULT 0 | Soft Delete |

### 1.10 Bảng `Orders`
| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|-------|
| Id | INT | PK, Identity | Khóa chính |
| UserId | INT | FK → Users | Khách hàng |
| OrderDate | DATETIME2 | DEFAULT NOW | Ngày đặt |
| TotalAmount | DECIMAL(18,2) | NOT NULL | Tổng tiền |
| Status | NVARCHAR(50) | DEFAULT 'Pending' | Trạng thái đơn |
| ShippingAddress | NVARCHAR(500) | NOT NULL | Địa chỉ giao |
| PhoneNumber | NVARCHAR(20) | NOT NULL | Số điện thoại |
| CouponCode | NVARCHAR(MAX) | NULL | Mã giảm giá |
| TrackingNumber | NVARCHAR(MAX) | NULL | Mã vận đơn GHN |
| CustomerNote | NVARCHAR(MAX) | NULL | Ghi chú KH |
| PaymentMethod | NVARCHAR(50) | DEFAULT 'COD' | PTTT |
| PaymentStatus | NVARCHAR(50) | DEFAULT 'Unpaid' | Trạng thái TT |
| DiscountAmount | DECIMAL(18,2) | DEFAULT 0 | Số tiền giảm |
| ShippingFee | DECIMAL(18,2) | DEFAULT 0 | Phí vận chuyển |
| ShippingZoneId | INT | FK → ShippingZones | Vùng vận chuyển |
| IsDeleted | BIT | DEFAULT 0 | Soft Delete |

> **Status values:** Pending → Confirmed → Shipping → Completed / Cancelled

### 1.11 Bảng `OrderDetails`
| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|-------|
| Id | INT | PK, Identity | Khóa chính |
| OrderId | INT | FK → Orders | Đơn hàng |
| VariantId | INT | FK → ProductVariants | Biến thể SP |
| Quantity | INT | NOT NULL | Số lượng |
| UnitPrice | DECIMAL(18,2) | NOT NULL | Đơn giá tại thời điểm |

### 1.12 Bảng `Coupons`
| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|-------|
| Id | INT | PK, Identity | Khóa chính |
| Code | NVARCHAR(50) | NOT NULL | Mã coupon |
| Description | NVARCHAR(200) | NOT NULL | Mô tả |
| DiscountAmount | DECIMAL(18,2) | NOT NULL | Giá trị giảm |
| IsPercentage | BIT | NOT NULL | true=%, false=fixed |
| MinOrderValue | DECIMAL(18,2) | NULL | Đơn tối thiểu |
| MaxDiscountAmount | DECIMAL(18,2) | NULL | Giảm tối đa |
| StartDate | DATETIME2 | NOT NULL | Ngày bắt đầu |
| EndDate | DATETIME2 | NOT NULL | Ngày kết thúc |
| UsageLimit | INT | NULL | Giới hạn lần dùng |
| UsedCount | INT | DEFAULT 0 | Đã dùng |
| IsActive | BIT | DEFAULT 1 | Kích hoạt |
| CouponType | NVARCHAR(20) | DEFAULT 'Product' | Product/Shipping |
| UserId | INT | NULL | Dành riêng user |
| TargetAudience | NVARCHAR(50) | DEFAULT 'All' | All/NewCustomer/LoyalCustomer |
| MinItemCount | INT | NULL | Số SP tối thiểu |

### 1.13 Bảng `Banners`
| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|-------|
| Id | INT | PK, Identity | Khóa chính |
| Title | NVARCHAR(255) | NOT NULL | Tiêu đề banner |
| ImageUrl | NVARCHAR(MAX) | NULL | Ảnh banner |
| Link | NVARCHAR(MAX) | NULL | URL chuyển hướng |
| IsActive | BIT | DEFAULT 1 | Hiển thị |
| SortOrder | INT | DEFAULT 0 | Thứ tự sắp xếp |
| IsDeleted | BIT | DEFAULT 0 | Soft Delete |
| CreatedAt | DATETIME2 | DEFAULT NOW | Ngày tạo |

### 1.14 Bảng `FlashSales`
| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|-------|
| Id | INT | PK, Identity | Khóa chính |
| ProductId | INT | FK → Products | Sản phẩm |
| FlashSalePrice | INT | NOT NULL | Giá Flash Sale |
| StockQuantity | INT | NOT NULL | SL dành cho event |
| StartTime | DATETIME2 | NOT NULL | Giờ bắt đầu |
| EndTime | DATETIME2 | NOT NULL | Giờ kết thúc |
| IsActive | BIT | NOT NULL | Kích hoạt |

### 1.15 Bảng `ShippingZones`
| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|-------|
| Id | INT | PK, Identity | Khóa chính |
| Name | NVARCHAR(100) | NOT NULL | Tên khu vực |
| BaseCost | DECIMAL(18,2) | NOT NULL | Phí cơ bản |
| CostPerKm | DECIMAL(18,2) | NOT NULL | Phí/km |
| DistanceKm | FLOAT | NOT NULL | Khoảng cách km |
| MaxCost | DECIMAL(18,2) | NULL | Phí tối đa |

### 1.16 Bảng `Reviews`
| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|-------|
| Id | INT | PK, Identity | Khóa chính |
| UserId | INT | FK → Users | Người đánh giá |
| ProductId | INT | FK → Products | Sản phẩm |
| Rating | INT | 1-5 | Số sao |
| Comment | NVARCHAR(1000) | NOT NULL | Nội dung |
| ImageUrl | NVARCHAR(MAX) | NULL | Ảnh đính kèm |
| IsApproved | BIT | DEFAULT 0 | Admin duyệt |
| CreatedAt | DATETIME2 | DEFAULT NOW | Ngày tạo |

### 1.17 Bảng `Contacts`
| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|-------|
| Id | INT | PK, Identity | Khóa chính |
| FullName | NVARCHAR(100) | NOT NULL | Tên người liên hệ |
| Email | NVARCHAR(MAX) | NOT NULL | Email |
| Phone | NVARCHAR(20) | NOT NULL | SĐT |
| Message | NVARCHAR(500) | NOT NULL | Nội dung |
| CreatedAt | DATETIME2 | DEFAULT NOW | Ngày gửi |
| IsResolved | BIT | DEFAULT 0 | Đã xử lý |
| ReplyMessage | NVARCHAR(MAX) | NULL | Phản hồi của admin |

### 1.18 Bảng `CartItems`
| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|-------|
| Id | INT | PK, Identity | Khóa chính |
| UserId | INT | FK → Users | Khách hàng |
| VariantId | INT | FK → ProductVariants | Biến thể SP |
| Quantity | INT | ≥1, NOT NULL | Số lượng |
| AddedDate | DATETIME2 | DEFAULT NOW | Ngày thêm |

### 1.19 Bảng `BlogPosts`
| Cột | Kiểu | Ràng buộc | Mô tả |
|-----|------|-----------|-------|
| Id | INT | PK, Identity | Khóa chính |
| Title | NVARCHAR(200) | NOT NULL | Tiêu đề bài viết |
| Content | NVARCHAR(MAX) | NOT NULL | Nội dung |
| Summary | NVARCHAR(500) | NOT NULL | Tóm tắt |
| FeaturedImageUrl | NVARCHAR(MAX) | NOT NULL | Ảnh đại diện |
| AuthorId | INT | FK → Users | Tác giả |
| CreatedAt | DATETIME2 | DEFAULT NOW | Ngày tạo |
| UpdatedAt | DATETIME2 | NULL | Ngày cập nhật |
| IsPublished | BIT | DEFAULT 0 | Đã xuất bản |

---

## 2. SƠ ĐỒ QUAN HỆ (ERD Summary)

```
Roles (1) ──────────── (N) Users
Users (1) ──────────── (N) Orders
Users (1) ──────────── (N) CartItems
Users (1) ──────────── (N) Reviews
Users (1) ──────────── (N) BlogPosts (as Author)
Categories (1) ─────── (N) Products
Suppliers (1) ──────── (N) Products
Suppliers (1) ──────── (N) Inventories
Products (1) ───────── (N) ProductVariants
Products (1) ───────── (N) Reviews
Products (1) ───────── (N) FlashSales
AttributeColors (1) ── (N) ProductVariants
AttributeSizes (1) ──── (N) ProductVariants
ProductVariants (1) ─── (N) OrderDetails
ProductVariants (1) ─── (N) CartItems
ProductVariants (1) ─── (N) Inventories
Orders (1) ─────────── (N) OrderDetails
ShippingZones (1) ───── (N) Orders
```
