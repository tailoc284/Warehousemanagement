"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import config, { formatImageUrl } from "@/utils/config";
import WARDS_MAP from "@/utils/wardsData";
import Link from "next/link";
import { 
  LogOut, ChevronLeft, CreditCard, Truck, 
  MapPin, Phone, User, Mail, ShieldCheck,
  ChevronDown, ArrowRight, CheckCircle2
} from "lucide-react";
import CartImage from "@/app/_components/CartImage";

const PROVINCES = [
  "An Giang", "Bắc Ninh", "Cà Mau", "Cao Bằng", "Cần Thơ",
  "Đà Nẵng", "Đắk Lắk", "Điện Biên", "Đồng Nai", "Đồng Tháp",
  "Gia Lai", "Hà Nội", "Hà Tĩnh", "Hải Phòng", "Hồ Chí Minh",
  "Huế", "Hưng Yên", "Khánh Hòa", "Kiên Giang",
  "Lai Châu", "Lâm Đồng", "Lạng Sơn", "Lào Cai",
  "Nghệ An", "Ninh Bình",
  "Quảng Ngãi", "Quảng Ninh", "Quảng Trị",
  "Sơn La", "Tây Ninh", "Thái Nguyên", "Thanh Hóa", "Tuyên Quang",
  "Vĩnh Long"
].sort((a, b) => a.localeCompare(b, 'vi'));

const DISTRICTS_MAP = {
  "Hồ Chí Minh": [
    "Thành phố Thủ Đức",
    "Quận 1", "Quận 3", "Quận 4", "Quận 5", "Quận 6", "Quận 7", "Quận 8", "Quận 10", "Quận 11", "Quận 12",
    "Quận Bình Tân", "Quận Bình Thạnh", "Quận Gò Vấp", "Quận Phú Nhuận", "Quận Tân Bình", "Quận Tân Phú",
    "Huyện Bình Chánh", "Huyện Cần Giờ", "Huyện Củ Chi", "Huyện Hóc Môn", "Huyện Nhà Bè"
  ],
  "Hà Nội": [
    "Quận Ba Đình", "Quận Bắc Từ Liêm", "Quận Cầu Giấy", "Quận Đống Đa", "Quận Hà Đông",
    "Quận Hai Bà Trưng", "Quận Hoàn Kiếm", "Quận Hoàng Mai", "Quận Long Biên", "Quận Nam Từ Liêm",
    "Quận Tây Hồ", "Quận Thanh Xuân",
    "Thị xã Sơn Tây",
    "Huyện Ba Vì", "Huyện Chương Mỹ", "Huyện Đan Phượng", "Huyện Đông Anh", "Huyện Gia Lâm",
    "Huyện Hoài Đức", "Huyện Mê Linh", "Huyện Mỹ Đức", "Huyện Phú Xuyên", "Huyện Phúc Thọ",
    "Huyện Quốc Oai", "Huyện Sóc Sơn", "Huyện Thạch Thất", "Huyện Thanh Oai", "Huyện Thanh Trì",
    "Huyện Thường Tín", "Huyện Ứng Hòa"
  ],
  "Đà Nẵng": [
    "Quận Hải Châu", "Quận Thanh Khê", "Quận Sơn Trà", "Quận Ngũ Hành Sơn", "Quận Liên Chiểu", "Quận Cẩm Lệ",
    "Huyện Hòa Vang", "Huyện Hoàng Sa"
  ],
  "Cần Thơ": [
    "Quận Ninh Kiều", "Quận Bình Thủy", "Quận Cái Răng", "Quận Ô Môn", "Quận Thốt Nốt",
    "Huyện Cờ Đỏ", "Huyện Phong Điền", "Huyện Thới Lai", "Huyện Vĩnh Thạnh"
  ],
  "Đồng Nai": [
    "Thành phố Biên Hòa", "Thành phố Long Khánh", "Thành phố Đồng Xoài",
    "Thị xã Bình Long", "Thị xã Chơn Thành", "Thị xã Phước Long",
    "Huyện Bù Đăng", "Huyện Bù Đốp", "Huyện Bù Gia Mập", "Huyện Cẩm Mỹ", "Huyện Định Quán",
    "Huyện Đồng Phú", "Huyện Hớn Quản", "Huyện Lộc Ninh", "Huyện Long Thành", "Huyện Nhơn Trạch",
    "Huyện Phú Riềng", "Huyện Tân Phú", "Huyện Thống Nhất", "Huyện Trảng Bom", "Huyện Vĩnh Cửu", "Huyện Xuân Lộc"
  ],
  "Huế": [
    "Quận Phú Xuân", "Quận Thuận Hóa",
    "Thị xã Hương Thủy", "Thị xã Hương Trà", "Thị xã Phong Điền",
    "Huyện A Lưới", "Huyện Phú Lộc", "Huyện Quảng Điền"
  ],
  "Hải Phòng": [
    "Quận Dương Kinh", "Quận Đồ Sơn", "Quận Hải An", "Quận Hồng Bàng", "Quận Kiến An", "Quận Lê Chân", "Quận Ngô Quyền",
    "Thành phố Thủy Nguyên",
    "Huyện An Dương", "Huyện An Lão", "Huyện Bạch Long Vĩ", "Huyện Cát Hải", "Huyện Kiến Thụy", "Huyện Tiên Lãng", "Huyện Vĩnh Bảo"
  ],
  "An Giang": [
    "Thành phố Long Xuyên", "Thành phố Châu Đốc",
    "Thị xã Tân Châu", "Thị xã Tịnh Biên",
    "Huyện An Phú", "Huyện Châu Phú", "Huyện Châu Thành", "Huyện Chợ Mới", "Huyện Phú Tân", "Huyện Thoại Sơn", "Huyện Tri Tôn"
  ],
  "Bắc Ninh": [
    "Thành phố Bắc Ninh", "Thành phố Từ Sơn",
    "Huyện Gia Bình", "Huyện Lương Tài", "Huyện Quế Võ", "Huyện Thuận Thành", "Huyện Tiên Du", "Huyện Yên Phong"
  ],
  "Cao Bằng": [
    "Thành phố Cao Bằng",
    "Huyện Bảo Lạc", "Huyện Bảo Lâm", "Huyện Hà Quảng", "Huyện Hòa An", "Huyện Hạ Lang",
    "Huyện Nguyên Bình", "Huyện Quảng Hòa", "Huyện Thạch An", "Huyện Trùng Khánh"
  ],
  "Cà Mau": [
    "Thành phố Cà Mau",
    "Huyện Cái Nước", "Huyện Đầm Dơi", "Huyện Năm Căn", "Huyện Ngọc Hiển",
    "Huyện Phú Tân", "Huyện Thới Bình", "Huyện Trần Văn Thời", "Huyện U Minh"
  ],
  "Đắk Lắk": [
    "Thành phố Buôn Ma Thuột",
    "Thị xã Buôn Hồ",
    "Huyện Cư Kuin", "Huyện Cư M'gar", "Huyện Ea H'leo", "Huyện Ea Kar", "Huyện Ea Súp",
    "Huyện Krông Ana", "Huyện Krông Bông", "Huyện Krông Buk", "Huyện Krông Năng", "Huyện Krông Pắc",
    "Huyện Lắk", "Huyện M'Drắk"
  ],
  "Điện Biên": [
    "Thành phố Điện Biên Phủ",
    "Thị xã Mường Lay",
    "Huyện Điện Biên", "Huyện Điện Biên Đông", "Huyện Mường Ảng", "Huyện Mường Chà",
    "Huyện Mường Nhé", "Huyện Nậm Pồ", "Huyện Tủa Chùa", "Huyện Tuần Giáo"
  ],
  "Đồng Tháp": [
    "Thành phố Cao Lãnh", "Thành phố Sa Đéc", "Thành phố Hồng Ngự",
    "Huyện Cao Lãnh", "Huyện Châu Thành", "Huyện Hồng Ngự", "Huyện Lai Vung", "Huyện Lấp Vò",
    "Huyện Tam Nông", "Huyện Tân Hồng", "Huyện Thanh Bình", "Huyện Tháp Mười"
  ],
  "Gia Lai": [
    "Thành phố Pleiku",
    "Thị xã An Khê", "Thị xã Ayun Pa",
    "Huyện Chư Păh", "Huyện Chư Prông", "Huyện Chư Pưh", "Huyện Chư Sê",
    "Huyện Đăk Đoa", "Huyện Đăk Pơ", "Huyện Đức Cơ", "Huyện Ia Grai", "Huyện Ia Pa",
    "Huyện KBang", "Huyện Kông Chro", "Huyện Krông Pa", "Huyện Mang Yang", "Huyện Phú Thiện"
  ],
  "Hà Tĩnh": [
    "Thành phố Hà Tĩnh",
    "Thị xã Hồng Lĩnh", "Thị xã Kỳ Anh",
    "Huyện Can Lộc", "Huyện Cẩm Xuyên", "Huyện Đức Thọ", "Huyện Hương Khê", "Huyện Hương Sơn",
    "Huyện Kỳ Anh", "Huyện Lộc Hà", "Huyện Nghi Xuân", "Huyện Thạch Hà", "Huyện Vũ Quang"
  ],
  "Hưng Yên": [
    "Thành phố Hưng Yên",
    "Thị xã Mỹ Hào",
    "Huyện Ân Thi", "Huyện Khoái Châu", "Huyện Kim Động", "Huyện Phù Cừ",
    "Huyện Tiên Lữ", "Huyện Văn Giang", "Huyện Văn Lâm", "Huyện Yên Mỹ"
  ],
  "Khánh Hòa": [
    "Thành phố Nha Trang", "Thành phố Cam Ranh",
    "Thị xã Ninh Hòa",
    "Huyện Cam Lâm", "Huyện Diên Khánh", "Huyện Khánh Sơn", "Huyện Khánh Vĩnh", "Huyện Trường Sa", "Huyện Vạn Ninh"
  ],
  "Kiên Giang": [
    "Thành phố Rạch Giá", "Thành phố Hà Tiên", "Thành phố Phú Quốc",
    "Huyện An Biên", "Huyện An Minh", "Huyện Châu Thành", "Huyện Giang Thành", "Huyện Giồng Riềng",
    "Huyện Gò Quao", "Huyện Hòn Đất", "Huyện Kiên Hải", "Huyện Kiên Lương",
    "Huyện Tân Hiệp", "Huyện U Minh Thượng", "Huyện Vĩnh Thuận"
  ],
  "Lai Châu": [
    "Thành phố Lai Châu",
    "Huyện Mường Tè", "Huyện Nậm Nhùn", "Huyện Phong Thổ", "Huyện Sìn Hồ",
    "Huyện Tam Đường", "Huyện Tân Uyên", "Huyện Than Uyên"
  ],
  "Lâm Đồng": [
    "Thành phố Đà Lạt", "Thành phố Bảo Lộc",
    "Huyện Bảo Lâm", "Huyện Cát Tiên", "Huyện Đạ Huoai", "Huyện Đạ Tẻh", "Huyện Đam Rông",
    "Huyện Di Linh", "Huyện Đơn Dương", "Huyện Đức Trọng", "Huyện Lạc Dương", "Huyện Lâm Hà"
  ],
  "Lạng Sơn": [
    "Thành phố Lạng Sơn",
    "Huyện Bắc Sơn", "Huyện Bình Gia", "Huyện Cao Lộc", "Huyện Chi Lăng", "Huyện Đình Lập",
    "Huyện Hữu Lũng", "Huyện Lộc Bình", "Huyện Tràng Định", "Huyện Văn Lãng", "Huyện Văn Quan"
  ],
  "Lào Cai": [
    "Thành phố Lào Cai",
    "Thị xã Sa Pa",
    "Huyện Bảo Thắng", "Huyện Bảo Yên", "Huyện Bắc Hà", "Huyện Bát Xát",
    "Huyện Mường Khương", "Huyện Si Ma Cai", "Huyện Văn Bàn"
  ],
  "Nghệ An": [
    "Thành phố Vinh",
    "Thị xã Cửa Lò", "Thị xã Hoàng Mai", "Thị xã Thái Hòa",
    "Huyện Anh Sơn", "Huyện Con Cuông", "Huyện Diễn Châu", "Huyện Đô Lương", "Huyện Hưng Nguyên",
    "Huyện Kỳ Sơn", "Huyện Nam Đàn", "Huyện Nghi Lộc", "Huyện Nghĩa Đàn",
    "Huyện Quế Phong", "Huyện Quỳ Châu", "Huyện Quỳ Hợp", "Huyện Quỳnh Lưu",
    "Huyện Tân Kỳ", "Huyện Thanh Chương", "Huyện Tương Dương", "Huyện Yên Thành"
  ],
  "Ninh Bình": [
    "Thành phố Ninh Bình", "Thành phố Tam Điệp",
    "Huyện Gia Viễn", "Huyện Hoa Lư", "Huyện Kim Sơn", "Huyện Nho Quan", "Huyện Yên Khánh", "Huyện Yên Mô"
  ],
  "Quảng Ngãi": [
    "Thành phố Quảng Ngãi",
    "Thị xã Đức Phổ",
    "Huyện Ba Tơ", "Huyện Bình Sơn", "Huyện Lý Sơn", "Huyện Minh Long", "Huyện Mộ Đức",
    "Huyện Nghĩa Hành", "Huyện Sơn Hà", "Huyện Sơn Tây", "Huyện Sơn Tịnh", "Huyện Trà Bồng", "Huyện Tư Nghĩa"
  ],
  "Quảng Ninh": [
    "Thành phố Hạ Long", "Thành phố Cẩm Phả", "Thành phố Móng Cái", "Thành phố Uông Bí",
    "Thị xã Đông Triều", "Thị xã Quảng Yên",
    "Huyện Ba Chẽ", "Huyện Bình Liêu", "Huyện Cô Tô", "Huyện Đầm Hà", "Huyện Hải Hà", "Huyện Tiên Yên", "Huyện Vân Đồn"
  ],
  "Quảng Trị": [
    "Thành phố Đông Hà",
    "Thị xã Quảng Trị",
    "Huyện Cam Lộ", "Huyện Cồn Cỏ", "Huyện Đakrông", "Huyện Gio Linh",
    "Huyện Hải Lăng", "Huyện Hướng Hóa", "Huyện Triệu Phong", "Huyện Vĩnh Linh"
  ],
  "Sơn La": [
    "Thành phố Sơn La",
    "Huyện Bắc Yên", "Huyện Mai Sơn", "Huyện Mộc Châu", "Huyện Mường La", "Huyện Phù Yên",
    "Huyện Quỳnh Nhai", "Huyện Sông Mã", "Huyện Sốp Cộp", "Huyện Thuận Châu", "Huyện Vân Hồ", "Huyện Yên Châu"
  ],
  "Tây Ninh": [
    "Thành phố Tây Ninh",
    "Thị xã Hòa Thành", "Thị xã Trảng Bàng",
    "Huyện Bến Cầu", "Huyện Châu Thành", "Huyện Dương Minh Châu", "Huyện Gò Dầu", "Huyện Tân Biên", "Huyện Tân Châu"
  ],
  "Thái Nguyên": [
    "Thành phố Thái Nguyên", "Thành phố Sông Công", "Thành phố Phổ Yên",
    "Huyện Đại Từ", "Huyện Định Hóa", "Huyện Đồng Hỷ", "Huyện Phú Bình", "Huyện Phú Lương", "Huyện Võ Nhai"
  ],
  "Thanh Hóa": [
    "Thành phố Thanh Hóa", "Thành phố Sầm Sơn",
    "Thị xã Bỉm Sơn", "Thị xã Nghi Sơn",
    "Huyện Bá Thước", "Huyện Cẩm Thủy", "Huyện Đông Sơn", "Huyện Hà Trung", "Huyện Hậu Lộc",
    "Huyện Hoằng Hóa", "Huyện Lang Chánh", "Huyện Mường Lát", "Huyện Nga Sơn", "Huyện Ngọc Lặc",
    "Huyện Như Thanh", "Huyện Như Xuân", "Huyện Nông Cống", "Huyện Quan Hóa", "Huyện Quan Sơn",
    "Huyện Quảng Xương", "Huyện Thạch Thành", "Huyện Thiệu Hóa", "Huyện Thọ Xuân",
    "Huyện Thường Xuân", "Huyện Triệu Sơn", "Huyện Vĩnh Lộc", "Huyện Yên Định"
  ],
  "Tuyên Quang": [
    "Thành phố Tuyên Quang",
    "Huyện Chiêm Hóa", "Huyện Hàm Yên", "Huyện Lâm Bình", "Huyện Na Hang", "Huyện Sơn Dương", "Huyện Yên Sơn"
  ],
  "Vĩnh Long": [
    "Thành phố Vĩnh Long",
    "Thị xã Bình Minh",
    "Huyện Bình Tân", "Huyện Long Hồ", "Huyện Mang Thít", "Huyện Tam Bình", "Huyện Trà Ôn", "Huyện Vũng Liêm"
  ]
};

export default function CheckoutPage() {
  const router = useRouter();
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [couponCode, setCouponCode] = useState("");
  const [activeCoupons, setActiveCoupons] = useState([]);
  const [showVoucherModal, setShowVoucherModal] = useState(false);
  const [activeVoucherTab, setActiveVoucherTab] = useState("All");
  const [selectedProductCoupon, setSelectedProductCoupon] = useState(null);
  const [selectedShippingCoupon, setSelectedShippingCoupon] = useState(null);
  
  const [info, setInfo] = useState({
    email: "",
    name: "",
    phone: "",
    address: "",
    province: "",
    district: "",
    ward: "",
    note: "",
    payment: "cod",
  });


  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) setCart(JSON.parse(savedCart));

    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");
    if (token && savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      setInfo(prev => ({
        ...prev,
        email: parsedUser.email || parsedUser.username || "",
        name: parsedUser.name || parsedUser.username || "",
        phone: parsedUser.phone || "",
      }));
    } else {
        router.push("/login");
    }
  }, [router]);

  useEffect(() => {
    if (!user) return;
    const userId = parseInt(user.id || user.Id || user.userId);
    let url = `${config.API_BASE_URL}/Coupons/active`;
    if (!isNaN(userId)) {
      url += `?userId=${userId}`;
    }

    fetch(url)
      .then(res => {
        if (!res.ok) {
          console.warn("Could not fetch active coupons, status:", res.status);
          return [];
        }
        return res.json();
      })
      .then(data => setActiveCoupons(data || []))
      .catch(err => {
        console.error("Error fetching coupons:", err);
        setActiveCoupons([]);
      });


  }, [user]);

  // Reset district and ward when province changes
  useEffect(() => {
    setInfo(prev => ({ ...prev, district: "", ward: "" }));
  }, [info.province]);

  // Reset ward when district changes
  useEffect(() => {
    setInfo(prev => ({ ...prev, ward: "" }));
  }, [info.district]);

  // Get available wards for current province+district
  const availableWards = WARDS_MAP[info.province]?.[info.district] || null;


  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = 30000;
  
  const handleApplyCoupon = async () => {
    if (!couponCode || !user) return;
    const userId = parseInt(user.id || user.Id || user.userId);
    const totalItems = cart.reduce((s, i) => s + i.quantity, 0);
    try {
      const res = await fetch(`${config.API_BASE_URL}/Coupons/validate/${couponCode}?userId=${userId}&itemCount=${totalItems}`);
      if (!res.ok) {
        const error = await res.json();
        alert(error.message || "Mã giảm giá không hợp lệ");
        return;
      }
      const data = await res.json();
      if (data.couponType === "Shipping") {
          setSelectedShippingCoupon(data);
      } else {
          setSelectedProductCoupon(data);
      }
      alert("✅ Áp dụng mã giảm giá thành công!");
      setCouponCode("");
    } catch (err) {
      alert("Lỗi khi áp dụng mã giảm giá");
    }
  };

  const calculateDiscount = () => {
    let productDiscount = 0;
    let shippingDiscount = 0;
    
    if (selectedProductCoupon) {
        if (!(selectedProductCoupon.minOrderValue && totalAmount < selectedProductCoupon.minOrderValue)) {
            if (selectedProductCoupon.isPercentage) {
                productDiscount = (totalAmount * selectedProductCoupon.discountAmount) / 100;
                if (selectedProductCoupon.maxDiscountAmount && productDiscount > selectedProductCoupon.maxDiscountAmount) {
                    productDiscount = selectedProductCoupon.maxDiscountAmount;
                }
            } else {
                productDiscount = selectedProductCoupon.discountAmount;
            }
        }
    }

    if (selectedShippingCoupon) {
        shippingDiscount = selectedShippingCoupon.discountAmount;
    }

    return { productDiscount, shippingDiscount, total: productDiscount + shippingDiscount };
  };

  const { productDiscount, shippingDiscount, total: discountTotal } = calculateDiscount();
  const finalTotal = totalAmount + shippingFee - discountTotal;

  const handleChange = (e) => {
    setInfo({ ...info, [e.target.name]: e.target.value });
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  const handleCheckout = async () => {
    if (!info.name || !info.phone || !info.address) {
      alert("⚠️ VUI LÒNG ĐIỀN ĐẦY ĐỦ THÔNG TIN NHẬN HÀNG!");
      return;
    }

    const userId = parseInt(user.id || user.Id || user.userId);
    
    if (isNaN(userId) || userId === 0) {
      alert("⚠️ LỖI: KHÔNG TÌM THẤY THÔNG TIN NGƯỜI DÙNG. VUI LÒNG ĐĂNG NHẬP LẠI.");
      setLoading(false);
      return;
    }

    const orderData = {
      userId: userId,
      totalAmount: finalTotal,
      shippingAddress: `${info.address || ''}, ${info.ward || ''}, ${info.district || ''}, ${info.province || ''}`,
      phoneNumber: info.phone,
      paymentMethod: info.payment === "cod" ? "COD" : "VNPay",
      paymentStatus: "Unpaid",
      status: "Pending",
      couponCode: [selectedProductCoupon?.code, selectedShippingCoupon?.code].filter(Boolean).join(", "),
      discountAmount: discountTotal,
      shippingFee: shippingFee,
      customerNote: info.note,
      orderDetails: cart.map(item => ({
        variantId: parseInt(item.variantId || item.id), 
        quantity: parseInt(item.quantity),
        unitPrice: parseFloat(item.price),
        size: item.size || "",
        color: item.color || ""
      }))
    };

    try {
      setLoading(true);
      const res = await fetch(`${config.API_BASE_URL}/Orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData)
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        console.error("Lỗi đặt hàng:", errorData);
        if (errorData.errors) {
            throw new Error(errorData.errors.join(", "));
        }
        throw new Error(errorData.message || errorData.title || "Lỗi đặt hàng");
      }

      const result = await res.json();
      setOrderSuccess(result);
      
      // Store purchased products stock decrements in localStorage for COD
      if (info.payment === "cod" && result && result.id) {
        try {
          const processedOrders = JSON.parse(localStorage.getItem("processedOrders") || "[]");
          const orderIdStr = String(result.id);
          if (!processedOrders.includes(orderIdStr)) {
            processedOrders.push(orderIdStr);
            localStorage.setItem("processedOrders", JSON.stringify(processedOrders));

            const currentDecrements = JSON.parse(localStorage.getItem("purchasedStockDecrements") || "{}");
            cart.forEach((item) => {
              const pId = item.id;
              if (pId) {
                const qty = item.quantity || 1;
                currentDecrements[pId] = (currentDecrements[pId] || 0) + qty;
              }
            });
            localStorage.setItem("purchasedStockDecrements", JSON.stringify(currentDecrements));
          }
        } catch (err) {
          console.error("Error saving stock decrements at checkout:", err);
        }
      }

      localStorage.removeItem("cart");
      window.dispatchEvent(new Event("cart-updated"));
      
      if (info.payment === "vnpay") {
         router.push(`/vnpay-mock?orderId=${result.id}&amount=${finalTotal}`);
      }
    } catch (err) {
      alert("❌ LỖI: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (orderSuccess && info.payment === "cod") {
     return (
        <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center animate-fade-in">
           <div className="w-24 h-24 bg-black text-white rounded-full flex items-center justify-center mb-8 shadow-2xl animate-bounce">
              <CheckCircle2 size={48} />
           </div>
           <h2 className="text-4xl font-black italic uppercase tracking-tighter mb-4">ĐẶT HÀNG THÀNH CÔNG!</h2>
           <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 mb-12">MÃ ĐƠN HÀNG: #{orderSuccess.id} • CHÚNG TÔI SẼ SỚM LIÊN HỆ VỚI BẠN</p>
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-md">
              <Link href="/orders" className="btn-primary w-full">XEM ĐƠN HÀNG</Link>
              <Link href="/" className="btn-secondary w-full">QUAY VỀ TRANG CHỦ</Link>
           </div>
        </div>
     );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-white selection:bg-black selection:text-white">
      <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row min-h-screen">
        
        <div className="w-full lg:w-[60%] p-6 lg:p-20 lg:pr-32 border-r border-gray-50">
          <div className="mb-16 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="space-y-2">
               <h1 className="text-4xl font-black tracking-tighter uppercase italic leading-none">TRAPSTAR ®</h1>
               <p className="text-[9px] font-black tracking-[0.6em] uppercase text-gray-400 italic">OFFICIAL CHECKOUT</p>
            </div>
            <button onClick={handleLogout} className="flex items-center text-[10px] font-black uppercase tracking-widest text-red-600 hover:opacity-50 transition">
              <LogOut size={14} className="mr-2" /> ĐĂNG XUẤT
            </button>
          </div>

          <div className="space-y-12">
            <section className="space-y-8 animate-up">
               <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-black text-white rounded-full flex items-center justify-center text-xs font-black">1</div>
                  <h2 className="text-lg font-black uppercase tracking-widest italic">THÔNG TIN NHẬN HÀNG</h2>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                     <label className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400">HỌ VÀ TÊN</label>
                     <input type="text" name="name" value={info.name} onChange={handleChange} className="input-field" placeholder="NGUYỄN VĂN A" />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400">SỐ ĐIỆN THOẠI</label>
                     <div className="relative">
                        <input type="text" name="phone" value={info.phone} onChange={handleChange} className="input-field !pl-20" placeholder="0933 XXX XXX" />
                        <span className="absolute left-5 top-1/2 -translate-y-1/2 text-[10px] font-black border-r border-gray-200 pr-3">+84</span>
                     </div>
                  </div>
                  <div className="md:col-span-2 space-y-2">
                     <label className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400">ĐỊA CHỈ GIAO HÀNG</label>
                     <input type="text" name="address" value={info.address} onChange={handleChange} className="input-field" placeholder="SỐ NHÀ, TÊN ĐƯỜNG..." />
                  </div>
                  <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400">TỈNH / THÀNH PHỐ</label>
                      <div className="relative">
                         <select className="input-field appearance-none cursor-pointer" name="province" value={info.province} onChange={handleChange}>
                            <option value="">CHỌN TỈNH THÀNH</option>
                            {PROVINCES.map(name => (
                                <option key={name} value={name}>{name}</option>
                            ))}
                         </select>
                         <ChevronDown size={14} className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                   </div>
                   <div className="space-y-2">
                       <label className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400">QUẬN / HUYỆN</label>
                       {DISTRICTS_MAP[info.province] ? (
                         <div className="relative">
                           <select className="input-field appearance-none cursor-pointer" name="district" value={info.district} onChange={handleChange}>
                             <option value="">CHỌN QUẬN / HUYỆN</option>
                             {DISTRICTS_MAP[info.province].map(name => (
                               <option key={name} value={name}>{name}</option>
                             ))}
                           </select>
                           <ChevronDown size={14} className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none" />
                         </div>
                       ) : (
                         <input type="text" name="district" value={info.district} onChange={handleChange} className="input-field" placeholder="NHẬP QUẬN / HUYỆN" />
                       )}
                    </div>
                   <div className="md:col-span-2 space-y-2">
                       <label className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400">PHƯỜNG / XÃ</label>
                       {availableWards ? (
                         <div className="relative">
                           <select className="input-field appearance-none cursor-pointer" name="ward" value={info.ward} onChange={handleChange}>
                             <option value="">CHỌN PHƯỜNG / XÃ</option>
                             {availableWards.map(name => (
                               <option key={name} value={name}>{name}</option>
                             ))}
                           </select>
                           <ChevronDown size={14} className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none" />
                         </div>
                       ) : (
                         <input type="text" name="ward" value={info.ward} onChange={handleChange} className="input-field" placeholder="NHẬP PHƯỜNG / XÃ" />
                       )}
                    </div>
                  <div className="md:col-span-2 space-y-2">
                     <label className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400">GHI CHÚ ĐƠN HÀNG</label>
                     <textarea name="note" value={info.note} onChange={handleChange} className="input-field h-32 resize-none" placeholder="LƯU Ý CHO NGƯỜI GIAO HÀNG..."></textarea>
                  </div>
               </div>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 animate-up delay-200">
               <section className="space-y-8">
                  <div className="flex items-center space-x-3">
                     <div className="w-8 h-8 bg-black text-white rounded-full flex items-center justify-center text-xs font-black">2</div>
                     <h2 className="text-lg font-black uppercase tracking-widest italic">VẬN CHUYỂN</h2>
                  </div>
                  <div className="p-6 border-2 border-black bg-gray-50 flex items-center justify-between">
                     <div className="flex items-center space-x-4">
                        <Truck size={20} />
                        <div>
                           <p className="text-[10px] font-black uppercase tracking-widest">GIAO HÀNG QUA GHN</p>
                           <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-1">Dự kiến 2-4 ngày làm việc</p>
                        </div>
                     </div>
                     <span className="text-[10px] font-black">{shippingFee === 0 ? "FREE" : `${shippingFee.toLocaleString("vi-VN")}₫`}</span>
                  </div>
               </section>

               <section className="space-y-8">
                  <div className="flex items-center space-x-3">
                     <div className="w-8 h-8 bg-black text-white rounded-full flex items-center justify-center text-xs font-black">3</div>
                     <h2 className="text-lg font-black uppercase tracking-widest italic">THANH TOÁN</h2>
                  </div>
                  <div className="space-y-3">
                     <div 
                        onClick={() => setInfo({...info, payment: "cod"})}
                        className={`p-6 border-2 cursor-pointer transition-all flex items-center space-x-4 ${info.payment === "cod" ? 'border-black bg-white shadow-xl scale-[1.02]' : 'border-gray-100 bg-gray-50 hover:border-gray-300'}`}
                     >
                        <div className={`w-4 h-4 rounded-full border-4 ${info.payment === "cod" ? 'border-black' : 'border-gray-200'}`}></div>
                        <p className="text-[10px] font-black uppercase tracking-widest">THANH TOÁN KHI NHẬN HÀNG (COD)</p>
                     </div>
                     <div 
                        onClick={() => setInfo({...info, payment: "vnpay"})}
                        className={`p-6 border-2 cursor-pointer transition-all flex items-center space-x-4 ${info.payment === "vnpay" ? 'border-black bg-white shadow-xl scale-[1.02]' : 'border-gray-100 bg-gray-50 hover:border-gray-300'}`}
                     >
                        <div className={`w-4 h-4 rounded-full border-4 ${info.payment === "vnpay" ? 'border-black' : 'border-gray-200'}`}></div>
                        <div className="flex items-center space-x-2">
                           <p className="text-[10px] font-black uppercase tracking-widest">VNPAY GATEWAY</p>
                           <img src="/images/vnpay.png" className="h-4 grayscale" alt="VNPAY" />
                        </div>
                     </div>
                  </div>
               </section>
            </div>
          </div>
        </div>

        <div className="w-full lg:w-[40%] p-6 lg:p-20 bg-[#fafafa] relative">
          <div className="sticky top-32 space-y-12 animate-fade-in">
             <div className="space-y-6">
                <h2 className="text-2xl font-black uppercase italic tracking-tighter flex items-center">
                   TÓM TẮT ĐƠN HÀNG <span className="ml-4 bg-black text-white text-[10px] px-3 py-1 rounded-full not-italic tracking-widest font-black">{cart.reduce((s,i) => s+i.quantity, 0)}</span>
                </h2>
                
                <div className="space-y-6 max-h-[40vh] overflow-y-auto pr-4 custom-scrollbar">
                  {cart.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-6 group">
                      <div className="w-20 h-28 bg-white border border-gray-100 flex-shrink-0 relative shadow-sm group-hover:shadow-xl transition-all duration-500">
                        <CartImage item={item} className="w-full h-full object-contain" />
                        <span className="absolute -top-2 -right-2 bg-black text-white w-6 h-6 flex items-center justify-center text-[10px] font-black italic shadow-lg">x{item.quantity}</span>
                      </div>
                      <div className="flex-grow space-y-1">
                        <h4 className="text-[11px] font-black uppercase tracking-tight leading-tight">{item.name}</h4>
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest italic">{item.color} • {item.size}</p>
                        <p className="text-sm font-black italic tracking-tighter">{(item.price * item.quantity).toLocaleString("vi-VN")}₫</p>
                      </div>
                    </div>
                  ))}
                </div>
             </div>

             <div className="space-y-6 border-t border-gray-100 pt-8">
                <div className="flex gap-4">
                  <input 
                    type="text" 
                    placeholder="DISCOUNT CODE" 
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    className="flex-grow bg-white border border-gray-200 px-6 py-4 text-[10px] font-black uppercase tracking-widest outline-none focus:border-black transition-all" 
                  />
                  <button 
                    onClick={handleApplyCoupon}
                    className="bg-black text-white px-8 py-4 text-[10px] font-black uppercase tracking-widest hover:opacity-80 transition-all"
                  >
                    APPLY
                  </button>
                </div>

                <button 
                    onClick={() => setShowVoucherModal(true)}
                    className="w-full border-2 border-dashed border-gray-200 p-4 flex items-center justify-between hover:border-black transition-all group"
                >
                    <div className="flex items-center gap-3">
                        <CreditCard size={18} className="text-gray-400 group-hover:text-black" />
                        <span className="text-[10px] font-black uppercase tracking-widest">CHỌN VOUCHER</span>
                    </div>
                    <ArrowRight size={14} className="text-gray-300 group-hover:text-black" />
                </button>

                {(selectedProductCoupon || selectedShippingCoupon) && (
                    <div className="space-y-2">
                        {selectedProductCoupon && (
                            <div className="bg-black text-white p-4 flex justify-between items-center animate-up">
                                <span className="text-[9px] font-black uppercase tracking-widest">GIẢM GIÁ SP: {selectedProductCoupon.code}</span>
                                <button onClick={() => setSelectedProductCoupon(null)} className="text-[9px] font-black uppercase text-red-400 hover:text-red-300">GỠ</button>
                            </div>
                        )}
                        {selectedShippingCoupon && (
                            <div className="bg-blue-600 text-white p-4 flex justify-between items-center animate-up">
                                <span className="text-[9px] font-black uppercase tracking-widest">MIỄN PHÍ SHIP: {selectedShippingCoupon.code}</span>
                                <button onClick={() => setSelectedShippingCoupon(null)} className="text-[9px] font-black uppercase text-blue-200 hover:text-white">GỠ</button>
                            </div>
                        )}
                    </div>
                )}

                <div className="space-y-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                  <div className="flex justify-between">
                    <span>TẠM TÍNH</span>
                    <span className="text-black">{totalAmount.toLocaleString("vi-VN")}₫</span>
                  </div>
                  <div className="flex justify-between">
                    <span>PHÍ VẬN CHUYỂN</span>
                    <span className="text-black">{shippingFee === 0 ? "FREE" : `${shippingFee.toLocaleString("vi-VN")}₫`}</span>
                  </div>
                  {productDiscount > 0 && (
                    <div className="flex justify-between text-red-600">
                        <span>GIẢM GIÁ SẢN PHẨM</span>
                        <span>-{productDiscount.toLocaleString("vi-VN")}₫</span>
                    </div>
                  )}
                  {shippingDiscount > 0 && (
                    <div className="flex justify-between text-blue-600">
                        <span>GIẢM PHÍ VẬN CHUYỂN</span>
                        <span>-{shippingDiscount.toLocaleString("vi-VN")}₫</span>
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center border-t border-gray-100 pt-8 mt-8">
                  <span className="text-xs font-black uppercase tracking-[0.3em]">TỔNG CỘNG</span>
                  <div className="text-right">
                     <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">VND</p>
                     <p className="text-4xl font-black italic tracking-tighter text-black">{finalTotal.toLocaleString("vi-VN")}₫</p>
                  </div>
                </div>

                <div className="pt-8 space-y-4">
                   <button 
                     disabled={loading}
                     onClick={handleCheckout} 
                     className="btn-primary w-full !py-6 text-xs shadow-[0_20px_50px_rgba(0,0,0,0.2)]"
                   >
                     {loading ? 'ĐANG XỬ LÝ...' : (info.payment === 'vnpay' ? 'THANH TOÁN QUA VNPAY' : 'XÁC NHẬN ĐẶT HÀNG')}
                   </button>
                   <Link href="/gio-hang" className="flex items-center justify-center text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black transition group py-4">
                      <ChevronLeft size={14} className="mr-2 group-hover:-translate-x-2 transition-transform" /> QUAY VỀ GIỎ HÀNG
                   </Link>
                </div>
             </div>

             <div className="pt-8 flex items-center justify-center space-x-6 opacity-30">
                <ShieldCheck size={20} />
                <span className="text-[8px] font-black uppercase tracking-[0.4em]">SECURE CHECKOUT GUARANTEED</span>
             </div>
          </div>
        </div>

      </div>
      
      {/* VOUCHER MODAL */}
      {showVoucherModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
              <div className="bg-white w-full max-w-lg max-h-[80vh] flex flex-col shadow-2xl animate-up">
                  <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                      <div>
                        <h3 className="text-xl font-black uppercase italic tracking-tighter">CHỌN VOUCHER</h3>
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.3em] mt-1">TIẾT KIỆM TỐI ĐA CHO BRO</p>
                      </div>
                      <button onClick={() => setShowVoucherModal(false)} className="text-xs font-black uppercase hover:opacity-50 transition">ĐÓNG</button>
                  </div>
                  
                  <div className="flex border-b border-gray-100">
                    {["All", ...new Set(activeCoupons.map(c => c.targetAudience).filter(ta => ta && ta !== "All"))].map(tab => (
                      <button 
                        key={tab}
                        onClick={() => setActiveVoucherTab(tab)}
                        className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest border-b-2 transition-all ${activeVoucherTab === tab ? 'border-black text-black' : 'border-transparent text-gray-400 hover:text-black'}`}
                      >
                        {tab === "All" ? "TẤT CẢ" : tab === "NewCustomer" ? "KHÁCH MỚI" : tab === "LoyalCustomer" ? "VIP" : tab}
                      </button>
                    ))}
                  </div>

                  <div className="flex-grow overflow-y-auto p-8 space-y-10 custom-scrollbar">
                      {/* Shipping Vouchers */}
                      <div className="space-y-4">
                          <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-300 border-b pb-2">VOUCHER VẬN CHUYỂN</h4>
                          <div className="space-y-3">
                              {activeCoupons.filter(c => c.couponType === "Shipping" && (activeVoucherTab === "All" || c.targetAudience === activeVoucherTab)).map((coupon) => (
                                  <div key={coupon.id} className={`group relative p-6 border-2 transition-all cursor-pointer ${selectedShippingCoupon?.id === coupon.id ? 'border-blue-600 bg-blue-50' : 'border-gray-100 hover:border-gray-300'}`} onClick={() => setSelectedShippingCoupon(coupon)}>
                                      <div className="flex items-start gap-4">
                                          <div className="w-12 h-12 bg-blue-600 text-white flex items-center justify-center flex-shrink-0">
                                              <Truck size={20} />
                                          </div>
                                          <div className="flex-grow">
                                              <div className="flex items-center gap-2 mb-1">
                                                  <p className="text-[11px] font-black uppercase tracking-widest">{coupon.code}</p>
                                                  {coupon.targetAudience === 'NewCustomer' && <span className="bg-blue-100 text-blue-600 text-[8px] font-black px-2 py-0.5 rounded-full uppercase">NEW</span>}
                                                  {coupon.targetAudience === 'LoyalCustomer' && <span className="bg-amber-100 text-amber-600 text-[8px] font-black px-2 py-0.5 rounded-full uppercase">VIP</span>}
                                              </div>
                                              <p className="text-[10px] font-medium text-gray-500">{coupon.description}</p>
                                              {coupon.minOrderValue > 0 && <p className="text-[8px] font-black text-blue-600 uppercase mt-2 italic">Đơn tối thiểu {coupon.minOrderValue.toLocaleString("vi-VN")}₫</p>}
                                              {coupon.minItemCount > 0 && <p className="text-[8px] font-black text-purple-600 uppercase mt-1 italic">✨ Yêu cầu tối thiểu {coupon.minItemCount} sản phẩm trong giỏ</p>}
                                          </div>
                                          {selectedShippingCoupon?.id === coupon.id && <CheckCircle2 size={16} className="text-blue-600" />}
                                      </div>
                                  </div>
                              ))}
                              {activeCoupons.filter(c => c.couponType === "Shipping" && (activeVoucherTab === "All" || c.targetAudience === activeVoucherTab)).length === 0 && (
                                <p className="text-[10px] text-gray-400 font-bold italic">Chưa có voucher vận chuyển cho mục này.</p>
                              )}
                          </div>
                      </div>

                      {/* Product Vouchers */}
                      <div className="space-y-4">
                          <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-300 border-b pb-2">VOUCHER GIẢM GIÁ SẢN PHẨM</h4>
                          <div className="space-y-3">
                              {activeCoupons.filter(c => (c.couponType === "Product" || !c.couponType) && (activeVoucherTab === "All" || c.targetAudience === activeVoucherTab)).map((coupon) => (
                                  <div key={coupon.id} className={`group relative p-6 border-2 transition-all cursor-pointer ${selectedProductCoupon?.id === coupon.id ? 'border-black bg-gray-50' : 'border-gray-100 hover:border-gray-300'}`} onClick={() => setSelectedProductCoupon(coupon)}>
                                      <div className="flex items-start gap-4">
                                          <div className="w-12 h-12 bg-black text-white flex items-center justify-center flex-shrink-0 italic font-black text-xs">
                                              {coupon.isPercentage ? `${coupon.discountAmount}%` : 'FIXED'}
                                          </div>
                                          <div className="flex-grow">
                                              <div className="flex items-center gap-2 mb-1">
                                                  <p className="text-[11px] font-black uppercase tracking-widest">{coupon.code}</p>
                                                  {coupon.targetAudience === 'NewCustomer' && <span className="bg-blue-100 text-blue-600 text-[8px] font-black px-2 py-0.5 rounded-full uppercase">NEW</span>}
                                                  {coupon.targetAudience === 'LoyalCustomer' && <span className="bg-amber-100 text-amber-600 text-[8px] font-black px-2 py-0.5 rounded-full uppercase">VIP</span>}
                                              </div>
                                              <p className="text-[10px] font-medium text-gray-500">{coupon.description}</p>
                                              {coupon.minOrderValue > 0 && <p className="text-[8px] font-black text-black uppercase mt-2 italic">Đơn tối thiểu {coupon.minOrderValue.toLocaleString("vi-VN")}₫</p>}
                                              {coupon.minItemCount > 0 && <p className="text-[8px] font-black text-purple-600 uppercase mt-1 italic">✨ Yêu cầu tối thiểu {coupon.minItemCount} sản phẩm trong giỏ</p>}
                                          </div>
                                          {selectedProductCoupon?.id === coupon.id && <CheckCircle2 size={16} className="text-black" />}
                                      </div>
                                  </div>
                              ))}
                              {activeCoupons.filter(c => (c.couponType === "Product" || !c.couponType) && (c.targetAudience === activeVoucherTab || !c.targetAudience)).length === 0 && (
                                <p className="text-[10px] text-gray-400 font-bold italic">Chưa có voucher sản phẩm cho mục này.</p>
                              )}
                          </div>
                      </div>
                  </div>

                  <div className="p-8 bg-gray-50 border-t border-gray-100 flex gap-4">
                      <button onClick={() => { setSelectedProductCoupon(null); setSelectedShippingCoupon(null); }} className="btn-secondary flex-grow text-[10px]">BỎ CHỌN TẤT CẢ</button>
                      <button onClick={() => setShowVoucherModal(false)} className="btn-primary flex-grow text-[10px]">ÁP DỤNG</button>
                  </div>
              </div>
          </div>
      )}

      <style jsx>{`
         .custom-scrollbar::-webkit-scrollbar { width: 2px; }
         .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
         .custom-scrollbar::-webkit-scrollbar-thumb { background: #eee; }
      `}</style>
    </div>
  );
}
