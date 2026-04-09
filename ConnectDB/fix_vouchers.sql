-- ============================================
-- 1. FIX lỗi encoding mô tả các voucher cũ
-- ============================================
UPDATE Coupons SET
    Description = N'Giảm 20% đơn từ 500k (Tối đa 100k)',
    TargetAudience = N'All'
WHERE Code = 'STREETSTYLE';

UPDATE Coupons SET
    Description = N'Giảm thẳng 50k cho đơn từ 200k',
    TargetAudience = N'All'
WHERE Code = 'FIX50K';

UPDATE Coupons SET
    Description = N'Giảm 30k phí ship cho đơn từ 99k',
    TargetAudience = N'All'
WHERE Code = 'FREESHIP99';

UPDATE Coupons SET
    Description = N'Miễn phí vận chuyển tối đa 100k',
    TargetAudience = N'LoyalCustomer'
WHERE Code = 'VIPSHIP';

UPDATE Coupons SET
    Description = N'Giảm 10% cho khách hàng mới',
    TargetAudience = N'NewCustomer',
    CouponType = N'Product'
WHERE Code = 'WELCOME10';

UPDATE Coupons SET
    TargetAudience = N'All'
WHERE Code = 'TESTVOUCHER';

-- ============================================
-- 2. THÊM voucher mới cho Khách Hàng Mới
-- ============================================

-- Voucher 5% - Khách mới
INSERT INTO Coupons (Code, Description, DiscountAmount, IsPercentage, MinOrderValue, MaxDiscountAmount, StartDate, EndDate, UsageLimit, UsedCount, IsActive, CouponType, TargetAudience)
VALUES (
    N'NEW5', 
    N'Chào mừng thành viên mới - Giảm 5% đơn đầu tiên', 
    5.00, 1, 0.00, 50000.00,
    '2026-01-01', '2026-12-31',
    1000, 0, 1, N'Product', N'NewCustomer'
);

-- Voucher 10% - Khách mới (min 150k)
INSERT INTO Coupons (Code, Description, DiscountAmount, IsPercentage, MinOrderValue, MaxDiscountAmount, StartDate, EndDate, UsageLimit, UsedCount, IsActive, CouponType, TargetAudience)
VALUES (
    N'NEW10', 
    N'Ưu đãi khách mới - Giảm 10% đơn từ 150k', 
    10.00, 1, 150000.00, 80000.00,
    '2026-01-01', '2026-12-31',
    1000, 0, 1, N'Product', N'NewCustomer'
);

-- Voucher 20% - Khách mới (min 300k)
INSERT INTO Coupons (Code, Description, DiscountAmount, IsPercentage, MinOrderValue, MaxDiscountAmount, StartDate, EndDate, UsageLimit, UsedCount, IsActive, CouponType, TargetAudience)
VALUES (
    N'NEW20', 
    N'Super ưu đãi khách mới - Giảm 20% đơn từ 300k (tối đa 120k)', 
    20.00, 1, 300000.00, 120000.00,
    '2026-01-01', '2026-12-31',
    500, 0, 1, N'Product', N'NewCustomer'
);

-- Voucher freeship khách mới
INSERT INTO Coupons (Code, Description, DiscountAmount, IsPercentage, MinOrderValue, MaxDiscountAmount, StartDate, EndDate, UsageLimit, UsedCount, IsActive, CouponType, TargetAudience)
VALUES (
    N'NEWSHIP', 
    N'Miễn phí vận chuyển cho đơn hàng đầu tiên', 
    30000.00, 0, 0.00, NULL,
    '2026-01-01', '2026-12-31',
    1000, 0, 1, N'Shipping', N'NewCustomer'
);

-- ============================================
-- 3. THÊM voucher mới cho Khách Hàng Thân Thiết (VIP)
-- ============================================

-- Voucher 30% VIP - Đơn trên 5 sản phẩm (MinOrderValue dùng để check số tiền, logic sp sẽ check bên validate)
INSERT INTO Coupons (Code, Description, DiscountAmount, IsPercentage, MinOrderValue, MaxDiscountAmount, StartDate, EndDate, UsageLimit, UsedCount, IsActive, CouponType, TargetAudience)
VALUES (
    N'VIP30', 
    N'VIP độc quyền - Giảm 30% đơn trên 5 sản phẩm (tối đa 300k)', 
    30.00, 1, 0.00, 300000.00,
    '2026-01-01', '2026-12-31',
    200, 0, 1, N'Product', N'LoyalCustomer'
);

-- Voucher 20% VIP thường (không cần điều kiện)
INSERT INTO Coupons (Code, Description, DiscountAmount, IsPercentage, MinOrderValue, MaxDiscountAmount, StartDate, EndDate, UsageLimit, UsedCount, IsActive, CouponType, TargetAudience)
VALUES (
    N'VIP20', 
    N'Đặc quyền thành viên VIP - Giảm 20% mọi đơn hàng (tối đa 200k)', 
    20.00, 1, 0.00, 200000.00,
    '2026-01-01', '2026-12-31',
    500, 0, 1, N'Product', N'LoyalCustomer'
);

-- Voucher freeship VIP cao cấp
INSERT INTO Coupons (Code, Description, DiscountAmount, IsPercentage, MinOrderValue, MaxDiscountAmount, StartDate, EndDate, UsageLimit, UsedCount, IsActive, CouponType, TargetAudience)
VALUES (
    N'VIPFREE', 
    N'VIP - Hoàn toàn miễn phí vận chuyển không giới hạn', 
    50000.00, 0, 0.00, NULL,
    '2026-01-01', '2026-12-31',
    500, 0, 1, N'Shipping', N'LoyalCustomer'
);

-- ============================================
-- 4. Kiểm tra kết quả
-- ============================================
SELECT Id, Code, Description, DiscountAmount, IsPercentage, TargetAudience, CouponType FROM Coupons ORDER BY TargetAudience, CouponType, Id;
