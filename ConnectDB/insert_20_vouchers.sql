-- 10 Vouchers cho phí vận chuyển (Shipping)
INSERT INTO Coupons (Code, Description, DiscountAmount, IsPercentage, MinOrderValue, MaxDiscountAmount, StartDate, EndDate, UsageLimit, UsedCount, IsActive, CouponType, TargetAudience) VALUES 
(N'FREESHIP10K', N'Giảm 10K phí vận chuyển', 10000.00, 0, 0.00, NULL, '2026-01-01', '2026-12-31', 100, 0, 1, N'Shipping', N'All'),
(N'FREESHIP15K', N'Giảm 15K phí vận chuyển đơn từ 150K', 15000.00, 0, 150000.00, NULL, '2026-01-01', '2026-12-31', 100, 0, 1, N'Shipping', N'All'),
(N'FREESHIP20K', N'Giảm 20K phí vận chuyển đơn từ 200K', 20000.00, 0, 200000.00, NULL, '2026-01-01', '2026-12-31', 100, 0, 1, N'Shipping', N'All'),
(N'FREESHIP25K', N'Giảm 25K phí vận chuyển đơn từ 250K', 25000.00, 0, 250000.00, NULL, '2026-01-01', '2026-12-31', 100, 0, 1, N'Shipping', N'All'),
(N'FREESHIP30K', N'Giảm 30K phí vận chuyển đơn từ 300K', 30000.00, 0, 300000.00, NULL, '2026-01-01', '2026-12-31', 100, 0, 1, N'Shipping', N'All'),
(N'SHIP50', N'Giảm 50% phí vận chuyển (tối đa 20K)', 50.00, 1, 0.00, 20000.00, '2026-01-01', '2026-12-31', 100, 0, 1, N'Shipping', N'All'),
(N'SHIP100', N'Miễn phí 100% vận chuyển (tối đa 40K)', 100.00, 1, 300000.00, 40000.00, '2026-01-01', '2026-12-31', 100, 0, 1, N'Shipping', N'LoyalCustomer'),
(N'NEWSHIP15', N'Giảm 15K ship cho khách mới', 15000.00, 0, 0.00, NULL, '2026-01-01', '2026-12-31', 100, 0, 1, N'Shipping', N'NewCustomer'),
(N'VIPSHIP30', N'Giảm 30K phí vận chuyển cho VIP', 30000.00, 0, 0.00, NULL, '2026-01-01', '2026-12-31', 100, 0, 1, N'Shipping', N'LoyalCustomer'),
(N'SHIPWEEKEND', N'Freeship cuối tuần (tối đa 25K)', 25000.00, 0, 100000.00, NULL, '2026-01-01', '2026-12-31', 100, 0, 1, N'Shipping', N'All');

-- 10 Vouchers cho hóa đơn sản phẩm (Product)
INSERT INTO Coupons (Code, Description, DiscountAmount, IsPercentage, MinOrderValue, MaxDiscountAmount, StartDate, EndDate, UsageLimit, UsedCount, IsActive, CouponType, TargetAudience) VALUES 
(N'SALE5', N'Giảm 5% cho mọi đơn hàng (Tối đa 50K)', 5.00, 1, 0.00, 50000.00, '2026-01-01', '2026-12-31', 100, 0, 1, N'Product', N'All'),
(N'SALE10', N'Giảm 10% đơn từ 200K (Tối đa 100K)', 10.00, 1, 200000.00, 100000.00, '2026-01-01', '2026-12-31', 100, 0, 1, N'Product', N'All'),
(N'SALE15', N'Giảm 15% đơn từ 500K (Tối đa 150K)', 15.00, 1, 500000.00, 150000.00, '2026-01-01', '2026-12-31', 100, 0, 1, N'Product', N'All'),
(N'SALE20', N'Giảm 20% đơn từ 1 Triệu (Tối đa 300K)', 20.00, 1, 1000000.00, 300000.00, '2026-01-01', '2026-12-31', 100, 0, 1, N'Product', N'All'),
(N'GIAM20K', N'Giảm thẳng 20K cho đơn từ 150K', 20000.00, 0, 150000.00, NULL, '2026-01-01', '2026-12-31', 100, 0, 1, N'Product', N'All'),
(N'GIAM50K', N'Giảm thẳng 50K cho đơn từ 300K', 50000.00, 0, 300000.00, NULL, '2026-01-01', '2026-12-31', 100, 0, 1, N'Product', N'All'),
(N'GIAM100K', N'Giảm thẳng 100K cho đơn từ 500K', 100000.00, 0, 500000.00, NULL, '2026-01-01', '2026-12-31', 100, 0, 1, N'Product', N'All'),
(N'NEW15', N'Khách mới - Giảm 15% (Tối đa 100K)', 15.00, 1, 0.00, 100000.00, '2026-01-01', '2026-12-31', 100, 0, 1, N'Product', N'NewCustomer'),
(N'VIP15', N'VIP - Giảm 15% mọi đơn hàng (Tối đa 150K)', 15.00, 1, 0.00, 150000.00, '2026-01-01', '2026-12-31', 100, 0, 1, N'Product', N'LoyalCustomer'),
(N'SUPERVIP', N'Super VIP - Giảm 25% đơn từ 2 Triệu (Tối đa 1 Triệu)', 25.00, 1, 2000000.00, 1000000.00, '2026-01-01', '2026-12-31', 100, 0, 1, N'Product', N'LoyalCustomer');
