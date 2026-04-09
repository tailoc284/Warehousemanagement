"use client";


import { useEffect, useState, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
const ChatBox = dynamic(() => import("@/app/_components/ChatBox"), { ssr: false });
import config from "@/utils/config";
import { 
  Search, User, ShoppingBag, Facebook, Youtube, Instagram, 
  Menu, X, ArrowRight, Truck, ShieldCheck, RefreshCcw,
  ChevronDown, LogOut, Package, UserCircle
} from "lucide-react";

export default function RootLayout({ children }) {
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  
  const router = useRouter();
  const pathname = usePathname();
  const dropdownRef = useRef(null);

  useEffect(() => {
    const checkUser = () => {
      const savedUser = localStorage.getItem("user");
      if (savedUser) setUser(JSON.parse(savedUser));
      else setUser(null);
    };
    checkUser();
    window.addEventListener("user-updated", checkUser);

    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      window.removeEventListener("user-updated", checkUser);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    setShowDropdown(false);
    window.dispatchEvent(new Event("user-updated"));
    router.push("/");
  };

  const handleSearch = () => {
    if (keyword.trim() !== "") {
      router.push(`/san-pham?keyword=${encodeURIComponent(keyword)}`);
      setKeyword('');
    }
  };

  useEffect(() => {
    const updateCartCount = () => {
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");
      const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(totalCount);
    };
    updateCartCount();
    window.addEventListener("cart-updated", updateCartCount);
    return () => window.removeEventListener("cart-updated", updateCartCount);
  }, []);

  const [categories, setCategories] = useState([]);
  const [showShopDropdown, setShowShopDropdown] = useState(false);
  const shopDropdownRef = useRef(null);

  useEffect(() => {
    fetch(`${config.API_BASE_URL}/Categories`)
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(err => console.error("Error fetching categories:", err));
  }, []);

  const navLinks = [
    { name: "SHOP", href: "/san-pham", hasDropdown: true },
    { name: "COLLAB'S", href: "/collabs" },
    { name: "OUTLET", href: "/outlet" },
    { name: "CONTACT", href: "/lien-he" },
    { name: "ABOUT US", href: "/gioi-thieu" },
  ];

  useEffect(() => {
    const handleClickOutsideShop = (event) => {
      if (shopDropdownRef.current && !shopDropdownRef.current.contains(event.target)) {
        setShowShopDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutsideShop);
    return () => document.removeEventListener("mousedown", handleClickOutsideShop);
  }, []);

  return (
      <div className="flex flex-col min-h-screen bg-white text-black selection:bg-black selection:text-white">
        
        {/* TOP BAR */}
        <div className="bg-black text-white py-2.5 text-[8px] font-black uppercase tracking-[0.4em] text-center italic overflow-hidden whitespace-nowrap">
           <div className="inline-block animate-marquee">
              FREE SHIPPING FOR ORDERS OVER 500K • TRAPSTAR® NEW COLLECTION IS OUT NOW • SHOP THE LATEST STREETWEAR • FREE SHIPPING FOR ORDERS OVER 500K • TRAPSTAR® NEW COLLECTION IS OUT NOW
           </div>
        </div>

        {/* HEADER */}
        <header className={`sticky top-0 z-[100] transition-all duration-700 ${isScrolled ? 'bg-white/95 backdrop-blur-2xl py-2 shadow-2xl' : 'bg-white py-3 border-b border-gray-100'}`}>
          <div className="max-w-[1440px] mx-auto px-6 lg:px-12 flex items-center justify-between">
            
            {/* Mobile Menu */}
            <button className="lg:hidden text-black hover:text-red-600 transition" onClick={() => setIsMobileMenuOpen(true)}>
               <Menu size={20} />
            </button>

            {/* Logo */}
            <Link href="/" className="absolute left-1/2 -translate-x-1/2 lg:static lg:translate-x-0 transition-all duration-700 hover:scale-105 active:scale-95">
               <img src="/logo.png" alt="Trapstar" className="h-6 lg:h-8 w-auto object-contain" suppressHydrationWarning />
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center space-x-10">
               {navLinks.map(link => (
                 <div key={link.name} className="relative group" 
                      onMouseEnter={() => link.hasDropdown && setShowShopDropdown(true)}
                      onMouseLeave={() => link.hasDropdown && setShowShopDropdown(false)}>
                    <Link 
                      href={link.href} 
                      className={`text-[11px] font-black tracking-[0.2em] transition-all duration-500 hover:text-red-600 flex items-center gap-1 ${pathname === link.href ? 'text-red-600' : 'text-black'}`}
                    >
                      {link.name}
                      {link.hasDropdown && <ChevronDown size={10} className={`transition-transform duration-500 ${showShopDropdown ? 'rotate-180' : ''}`} />}
                      <span className={`absolute -bottom-1 left-0 h-[3px] bg-red-600 transition-all duration-500 ${pathname === link.href ? 'w-full' : 'w-0 group-hover:w-full'}`}></span>
                    </Link>

                    {/* Shop Dropdown */}
                    {link.hasDropdown && showShopDropdown && (
                      <div className="absolute top-full left-0 pt-6 z-[200]">
                         <div className="w-64 bg-black text-white shadow-2xl animate-up py-4 flex flex-col">
                            {categories.map(cat => (
                               <Link 
                                 key={cat.id} 
                                 href={`/san-pham?cate=${encodeURIComponent(cat.name)}`}
                                 className="px-8 py-4 text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all border-b border-white/5 last:border-0"
                               >
                                 {cat.name}
                               </Link>
                            ))}
                            {categories.length === 0 && (
                               <div className="px-8 py-4 text-[10px] text-gray-500 uppercase italic">Loading...</div>
                            )}
                         </div>
                      </div>
                    )}
                 </div>
               ))}
            </nav>

            {/* Icons */}
            <div className="flex items-center space-x-5 lg:space-x-10">
              
              {/* Search */}
              <div className="hidden lg:flex items-center relative group">
                <input
                  type="text"
                  placeholder="SEARCH..."
                  className="bg-transparent border-b-2 border-gray-100 focus:border-black py-2 text-[10px] font-black tracking-widest w-32 focus:w-64 transition-all duration-700 outline-none"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                />
                <Search 
                  size={16} 
                  className="absolute right-0 text-gray-300 group-focus-within:text-black hover:text-black transition-colors cursor-pointer" 
                  onClick={handleSearch}
                />
              </div>

              {/* Account Dropdown (CLICK BASED) */}
              <div className="relative" ref={dropdownRef}>
                <button 
                  onClick={() => setShowDropdown(!showDropdown)}
                  className={`flex items-center space-x-2 transition-all duration-500 hover:scale-110 ${showDropdown ? 'text-red-600' : 'text-black'}`}
                >
                  <User size={18} strokeWidth={2.5} />
                </button>
                
                {showDropdown && (
                  <div className="absolute right-0 mt-6 w-72 bg-white border border-gray-100 shadow-[0_40px_80px_rgba(0,0,0,0.15)] animate-up z-[110]">
                    {!user ? (
                      <div className="p-10 space-y-6 text-center">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto">
                           <User size={32} className="text-gray-200" />
                        </div>
                        <div className="space-y-2">
                           <p className="text-[10px] font-black uppercase tracking-[0.2em] leading-relaxed">MEMBER AREA</p>
                           <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed">Đăng nhập để trải nghiệm đặc quyền Streetwear</p>
                        </div>
                        <a href="/login" className="btn-primary w-full !py-4 shadow-xl">ĐĂNG NHẬP</a>
                        <a href="/register" className="block text-[9px] font-black uppercase tracking-widest text-gray-400 hover:text-black transition-colors">CHƯA CÓ TÀI KHOẢN?</a>
                      </div>
                    ) : (
                      <div className="divide-y divide-gray-50">
                        <div className="px-8 py-10 bg-gray-50/50">
                           <div className="flex items-center space-x-4">
                              <div className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center font-black italic">
                                 {(user.fullName || user.username || user.name || "U").charAt(0).toUpperCase()}
                              </div>
                              <div className="space-y-1">
                                 <p className={`text-[9px] font-black uppercase tracking-widest ${user?.customerType === 'Khách hàng thân thiết' ? 'text-red-600 animate-pulse flex items-center gap-1' : 'text-gray-400'}`}>
                                    {user?.customerType === 'Khách hàng thân thiết' ? '👑 KHÁCH HÀNG VIP' : 'Tài khoản'}
                                 </p>
                                 <p className="text-xs font-black uppercase tracking-tight truncate max-w-[140px]">{user.fullName || user.username || user.name}</p>
                              </div>
                           </div>
                        </div>
                        <div className="py-2">
                           <a href="/profile" className="flex items-center space-x-4 px-8 py-4 text-[10px] font-black hover:bg-gray-50 transition uppercase tracking-widest group">
                              <UserCircle size={16} className="text-gray-300 group-hover:text-black transition-colors" />
                              <span>Thông tin cá nhân</span>
                           </a>
                           <a href="/orders" className="flex items-center space-x-4 px-8 py-4 text-[10px] font-black hover:bg-gray-50 transition uppercase tracking-widest group">
                              <Package size={16} className="text-gray-300 group-hover:text-black transition-colors" />
                              <span>Lịch sử đơn hàng</span>
                           </a>
                        </div>
                        <button 
                          onClick={handleLogout} 
                          className="w-full flex items-center space-x-4 px-8 py-5 text-[10px] font-black text-red-600 hover:bg-red-50 transition uppercase tracking-widest"
                        >
                           <LogOut size={16} />
                           <span>Đăng xuất tài khoản</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Cart */}
              <button onClick={() => router.push("/gio-hang")} className="relative group p-2 hover:scale-110 transition-all duration-500">
                <ShoppingBag size={18} strokeWidth={2.5} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[7px] font-black h-4 w-4 rounded-full flex items-center justify-center shadow-xl animate-bounce">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Mobile Menu */}
        <div className={`fixed inset-0 z-[200] bg-black/60 backdrop-blur-xl transition-opacity duration-700 ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
           <div className={`absolute left-0 top-0 bottom-0 w-[85%] max-w-sm bg-white p-10 transition-transform duration-700 cubic-bezier(0.4, 0, 0.2, 1) ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
              <div className="flex justify-between items-center mb-10">
                 <img src="/logo.png" className="h-8" />
                 <button className="p-2 hover:bg-gray-100 rounded-full transition-colors" onClick={() => setIsMobileMenuOpen(false)}><X size={24} /></button>
              </div>
              {/* Mobile Search */}
              <div className="mb-10 relative flex items-center">
                <input
                  type="text"
                  placeholder="TÌM KIẾM..."
                  className="w-full bg-transparent border-b-2 border-gray-200 focus:border-black py-2.5 text-[10px] font-black tracking-widest outline-none uppercase"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSearch();
                      setIsMobileMenuOpen(false);
                    }
                  }}
                />
                <Search 
                  size={16} 
                  className="absolute right-0 text-gray-400 hover:text-black cursor-pointer transition-colors" 
                  onClick={() => {
                    handleSearch();
                    setIsMobileMenuOpen(false);
                  }} 
                />
              </div>
              <div className="flex flex-col space-y-10">
                 {navLinks.map(link => (
                    <a key={link.name} href={link.href} className="text-4xl font-black italic uppercase tracking-tighter hover:text-red-600 transition-all duration-500 hover:translate-x-4">{link.name}</a>
                 ))}
              </div>
              <div className="mt-32 pt-10 border-t border-gray-100 space-y-8">
                 {user ? (
                    <div className="space-y-6">
                       <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-black text-white rounded-full flex items-center justify-center font-black italic">{(user.fullName || user.username || user.name || "U").charAt(0).toUpperCase()}</div>
                          <p className="text-sm font-black uppercase">{user.fullName || user.username || user.name}</p>
                       </div>
                       <button onClick={handleLogout} className="btn-secondary w-full !py-4 text-xs">ĐĂNG XUẤT</button>
                    </div>
                 ) : (
                    <a href="/login" className="btn-primary w-full !py-4 shadow-2xl">ĐĂNG NHẬP</a>
                 )}
              </div>
           </div>
        </div>

        <main className="flex-grow">{children}</main>
        <ChatBox />

        {/* Footer */}
        <footer className="bg-black text-white pt-32 pb-16">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-20">
              
              <div className="space-y-10">
                <img src="/logo.png" className="h-10 w-auto invert object-contain" alt="Logo Footer" suppressHydrationWarning />
                <p className="text-[10px] text-gray-500 font-black leading-relaxed uppercase tracking-[0.2em] italic">
                   TRAPSTAR ® STUDIO - THƯƠNG HIỆU STREETWEAR TIÊN PHONG TẠI VIỆT NAM TỪ NĂM 2017. <br/> CHÚNG TÔI KHÔNG CHỈ LÀ THỜI TRANG, CHÚNG TÔI LÀ VĂN HÓA.
                </p>
                <div className="flex space-x-6">
                   <a href="#" className="text-gray-500 hover:text-white transition-all duration-500 hover:scale-125"><Facebook size={20} /></a>
                   <a href="#" className="text-gray-500 hover:text-white transition-all duration-500 hover:scale-125"><Instagram size={20} /></a>
                   <a href="#" className="text-gray-500 hover:text-white transition-all duration-500 hover:scale-125"><Youtube size={20} /></a>
                </div>
              </div>

              <div className="space-y-10">
                <h4 className="text-sm font-black italic tracking-[0.2em] text-red-600 uppercase underline decoration-2 underline-offset-8">THÔNG TIN</h4>
                <ul className="space-y-4 text-[10px] font-black text-gray-500 uppercase tracking-widest">
                  <li><a href="#" className="hover:text-white transition-all duration-500 hover:translate-x-3 inline-block">Về Trapstar</a></li>
                  <li><a href="#" className="hover:text-white transition-all duration-500 hover:translate-x-3 inline-block">Hệ thống Showroom</a></li>
                  <li><a href="#" className="hover:text-white transition-all duration-500 hover:translate-x-3 inline-block">Tuyển dụng</a></li>
                  <li><a href="#" className="hover:text-white transition-all duration-500 hover:translate-x-3 inline-block">Collab Project</a></li>
                </ul>
              </div>

              <div className="space-y-10">
                <h4 className="text-sm font-black italic tracking-[0.2em] text-red-600 uppercase underline decoration-2 underline-offset-8">HỖ TRỢ</h4>
                <ul className="space-y-4 text-[10px] font-black text-gray-500 uppercase tracking-widest">
                  <li><a href="#" className="hover:text-white transition-all duration-500 hover:translate-x-3 inline-block">Chính sách Bảo mật</a></li>
                  <li><a href="#" className="hover:text-white transition-all duration-500 hover:translate-x-3 inline-block">Chính sách Đổi trả</a></li>
                  <li><a href="#" className="hover:text-white transition-all duration-500 hover:translate-x-3 inline-block">Chính sách Vận chuyển</a></li>
                  <li><a href="#" className="hover:text-white transition-all duration-500 hover:translate-x-3 inline-block">Hướng dẫn mua hàng</a></li>
                </ul>
              </div>

              <div className="space-y-10">
                <h4 className="text-sm font-black italic tracking-[0.2em] text-red-600 uppercase underline decoration-2 underline-offset-8">LIÊN HỆ</h4>
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest leading-relaxed">
                   HOTLINE: 1900 XXX XXX <br/> EMAIL: CONTACT@TRAPSTAR.VN <br/> TÒA NHÀ ABC, QUẬN 1, TP.HCM
                </p>
                <div className="pt-6 border-t border-gray-900">
                   <p className="text-[8px] font-black text-gray-700 uppercase tracking-[0.4em]">CERTIFIED SAFE &amp; SECURE</p>
                </div>
              </div>
            </div>

            <div className="mt-32 pt-12 border-t border-gray-900 flex flex-col md:flex-row justify-between items-center gap-10">
               <p className="text-[9px] font-black text-gray-700 tracking-[0.3em] uppercase italic">TRAPSTAR ® 2024. BUILT WITH PASSION IN VIETNAM.</p>
               <div className="flex items-center space-x-12 opacity-10 grayscale">
                  <Truck size={28} />
                  <ShieldCheck size={28} />
                  <RefreshCcw size={28} />
               </div>
            </div>
          </div>
        </footer>

        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
          .animate-marquee { display: inline-block; animation: marquee 25s linear infinite; }
          .custom-scrollbar::-webkit-scrollbar { width: 3px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: #333; }
          @keyframes navProgress { 0% { width: 0%; } 50% { width: 70%; } 100% { width: 100%; } }
          .nav-progress { position: fixed; top: 0; left: 0; height: 3px; background: red; z-index: 9999; animation: navProgress 2s ease-out forwards; }
        `}} />
      </div>
  );
}
