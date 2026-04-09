const WARDS_MAP = {
  "Hồ Chí Minh": {
    "Thành phố Thủ Đức": [
      "An Khánh","An Lợi Đông","An Phú","Bình Chiểu","Bình Thọ","Bình Trưng Đông","Bình Trưng Tây",
      "Cát Lái","Hiệp Bình Chánh","Hiệp Bình Phước","Hiệp Phú","Linh Chiểu","Linh Đông","Linh Tây",
      "Linh Trung","Linh Xuân","Long Bình","Long Phước","Long Thạnh Mỹ","Long Trường","Phú Hữu",
      "Phước Bình","Phước Long A","Phước Long B","Tam Bình","Tam Phú","Tăng Nhơn Phú A","Tăng Nhơn Phú B",
      "Tân Phú","Thảo Điền","Thủ Thiêm","Trường Thọ","Trường Thạnh"
    ],
    "Quận 1": ["Bến Nghé","Bến Thành","Cầu Kho","Cầu Ông Lãnh","Cô Giang","Đa Kao","Nguyễn Cư Trinh","Nguyễn Thái Bình","Phạm Ngũ Lão","Tân Định"],
    "Quận 3": ["Võ Thị Sáu","Phường 1","Phường 4","Phường 5","Phường 9","Phường 12","Phường 13","Phường 14"],
    "Quận 4": ["Phường 1","Phường 2","Phường 3","Phường 4","Phường 6","Phường 8","Phường 9","Phường 10","Phường 13","Phường 14","Phường 15","Phường 16","Phường 18"],
    "Quận 5": ["Phường 1","Phường 2","Phường 3","Phường 4","Phường 5","Phường 6","Phường 7","Phường 8","Phường 9","Phường 10","Phường 11","Phường 12","Phường 13","Phường 14","Phường 15"],
    "Quận 6": ["Phường 1","Phường 2","Phường 3","Phường 4","Phường 5","Phường 6","Phường 7","Phường 8","Phường 9","Phường 10","Phường 11","Phường 12","Phường 13","Phường 14"],
    "Quận 7": ["Bình Thuận","Phú Mỹ","Phú Thuận","Tân Hưng","Tân Kiểng","Tân Phong","Tân Phú","Tân Quy","Tân Thuận Đông","Tân Thuận Tây"],
    "Quận 8": ["Phường 1","Phường 2","Phường 3","Phường 4","Phường 5","Phường 6","Phường 7","Phường 8","Phường 9","Phường 10","Phường 11","Phường 12","Phường 13","Phường 14","Phường 15","Phường 16"],
    "Quận 10": ["Phường 1","Phường 2","Phường 3","Phường 4","Phường 5","Phường 6","Phường 7","Phường 8","Phường 9","Phường 10","Phường 11","Phường 12","Phường 13","Phường 14","Phường 15"],
    "Quận 11": ["Phường 1","Phường 2","Phường 3","Phường 4","Phường 5","Phường 6","Phường 7","Phường 8","Phường 9","Phường 10","Phường 11","Phường 12","Phường 13","Phường 14","Phường 15","Phường 16"],
    "Quận 12": ["An Phú Đông","Đông Hưng Thuận","Hiệp Thành","Tân Chánh Hiệp","Tân Hưng Thuận","Tân Thới Hiệp","Tân Thới Nhất","Thạnh Lộc","Thạnh Xuân","Thới An","Trung Mỹ Tây"],
    "Quận Bình Tân": ["An Lạc","An Lạc A","Bình Hưng Hòa","Bình Hưng Hòa A","Bình Hưng Hòa B","Bình Trị Đông","Bình Trị Đông A","Bình Trị Đông B","Tân Tạo","Tân Tạo A"],
    "Quận Bình Thạnh": ["Phường 1","Phường 2","Phường 3","Phường 5","Phường 6","Phường 7","Phường 11","Phường 12","Phường 13","Phường 14","Phường 15","Phường 17","Phường 19","Phường 21","Phường 22","Phường 24","Phường 25","Phường 26","Phường 27","Phường 28"],
    "Quận Gò Vấp": ["Phường 1","Phường 3","Phường 4","Phường 5","Phường 6","Phường 7","Phường 8","Phường 9","Phường 10","Phường 11","Phường 12","Phường 13","Phường 14","Phường 15","Phường 16","Phường 17"],
    "Quận Phú Nhuận": ["Phường 1","Phường 2","Phường 3","Phường 4","Phường 5","Phường 7","Phường 8","Phường 9","Phường 10","Phường 11","Phường 12","Phường 13","Phường 14","Phường 15","Phường 17"],
    "Quận Tân Bình": ["Phường 1","Phường 2","Phường 3","Phường 4","Phường 5","Phường 6","Phường 7","Phường 8","Phường 9","Phường 10","Phường 11","Phường 12","Phường 13","Phường 14","Phường 15"],
    "Quận Tân Phú": ["Hiệp Tân","Hòa Thạnh","Phú Thạnh","Phú Thọ Hòa","Phú Trung","Sơn Kỳ","Tân Quý","Tân Sơn Nhì","Tân Thành","Tân Thới Hòa","Tây Thạnh"],
    "Huyện Bình Chánh": ["An Phú Tây","Bình Chánh","Bình Hưng","Bình Lợi","Đa Phước","Hưng Long","Lê Minh Xuân","Phạm Văn Hai","Phong Phú","Quy Đức","Tân Kiên","Tân Nhựt","Tân Quý Tây","Tân Túc","Vĩnh Lộc A","Vĩnh Lộc B"],
    "Huyện Cần Giờ": ["An Thới Đông","Bình Khánh","Cần Thạnh","Long Hòa","Lý Nhơn","Tam Thôn Hiệp","Thạnh An"],
    "Huyện Củ Chi": ["An Nhơn Tây","An Phú","Bình Mỹ","Hòa Phú","Nhuận Đức","Phạm Văn Cội","Phú Hòa Đông","Phú Mỹ Hưng","Phước Hiệp","Phước Thạnh","Phước Vĩnh An","Tân An Hội","Tân Phú Trung","Tân Thạnh Đông","Tân Thạnh Tây","Tân Thông Hội","Thái Mỹ","Trung An","Trung Lập Hạ","Trung Lập Thượng"],
    "Huyện Hóc Môn": ["Bà Điểm","Đông Thạnh","Nhị Bình","Tân Hiệp","Tân Thới Nhì","Tân Xuân","Thới Tam Thôn","Trung Chánh","Xuân Thới Đông","Xuân Thới Sơn","Xuân Thới Thượng","TT. Hóc Môn"],
    "Huyện Nhà Bè": ["Hiệp Phước","Long Thới","Nhơn Đức","Phú Xuân","Phước Kiểng","Phước Lộc","TT. Nhà Bè"]
  },
  "Hà Nội": {
    "Quận Ba Đình": ["Cống Vị","Điện Biên","Đội Cấn","Giảng Võ","Kim Mã","Liễu Giai","Ngọc Hà","Ngọc Khánh","Nguyễn Trung Trực","Phúc Xá","Quán Thánh","Thành Công","Trúc Bạch","Vĩnh Phúc"],
    "Quận Bắc Từ Liêm": ["Cổ Nhuế 1","Cổ Nhuế 2","Đông Ngạc","Đức Thắng","Liên Mạc","Minh Khai","Phú Diễn","Phúc Diễn","Tây Tựu","Thượng Cát","Thụy Phương","Xuân Đỉnh","Xuân Tảo"],
    "Quận Cầu Giấy": ["Dịch Vọng","Dịch Vọng Hậu","Mai Dịch","Nghĩa Đô","Nghĩa Tân","Quan Hoa","Trung Hòa","Yên Hòa"],
    "Quận Đống Đa": ["Cát Linh","Hàng Bột","Khâm Thiên","Khương Thượng","Kim Liên","Láng Hạ","Láng Thượng","Nam Đồng","Ngã Tư Sở","Ô Chợ Dừa","Phương Liên","Phương Mai","Quang Trung","Thịnh Quang","Trung Liệt","Trung Phụng","Trung Tự","Văn Chương","Văn Miếu"],
    "Quận Hà Đông": ["Biên Giang","Dương Nội","Đồng Mai","Hà Cầu","Kiến Hưng","La Khê","Mỗ Lao","Nguyễn Trãi","Phú La","Phú Lãm","Phú Lương","Phúc La","Quang Trung","Văn Quán","Vạn Phúc","Yên Nghĩa","Yết Kiêu"],
    "Quận Hai Bà Trưng": ["Bạch Đằng","Bạch Mai","Bùi Thị Xuân","Cầu Dền","Đống Mác","Đồng Nhân","Đồng Tâm","Lê Đại Hành","Minh Khai","Ngô Thì Nhậm","Nguyễn Du","Phố Huế","Quỳnh Lôi","Quỳnh Mai","Thanh Lương","Thanh Nhàn","Trương Định","Vĩnh Tuy"],
    "Quận Hoàn Kiếm": ["Chương Dương","Cửa Đông","Cửa Nam","Đồng Xuân","Hàng Bạc","Hàng Bài","Hàng Bồ","Hàng Bông","Hàng Buồm","Hàng Đào","Hàng Gai","Hàng Mã","Hàng Trống","Lý Thái Tổ","Phan Chu Trinh","Phúc Tân","Tràng Tiền","Trần Hưng Đạo"],
    "Quận Hoàng Mai": ["Đại Kim","Định Công","Giáp Bát","Hoàng Liệt","Hoàng Văn Thụ","Lĩnh Nam","Mai Động","Tân Mai","Thanh Trì","Thịnh Liệt","Trần Phú","Tương Mai","Vĩnh Hưng","Yên Sở"],
    "Quận Long Biên": ["Bồ Đề","Cự Khối","Đức Giang","Giang Biên","Gia Thụy","Long Biên","Ngọc Lâm","Ngọc Thụy","Phúc Đồng","Phúc Lợi","Sài Đồng","Thạch Bàn","Thượng Thanh","Việt Hưng"],
    "Quận Nam Từ Liêm": ["Cầu Diễn","Đại Mỗ","Mễ Trì","Mỹ Đình 1","Mỹ Đình 2","Phú Đô","Phương Canh","Tây Mỗ","Trung Văn","Xuân Phương"],
    "Quận Tây Hồ": ["Bưởi","Nhật Tân","Phú Thượng","Quảng An","Thụy Khuê","Tứ Liên","Xuân La","Yên Phụ"],
    "Quận Thanh Xuân": ["Hạ Đình","Khương Đình","Khương Mai","Khương Trung","Kim Giang","Nhân Chính","Phương Liệt","Thanh Xuân Bắc","Thanh Xuân Nam","Thanh Xuân Trung","Thượng Đình"]
  }
};

export default WARDS_MAP;
