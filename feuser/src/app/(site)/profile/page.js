"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import config, { formatImageUrl } from "@/utils/config";
import { Mail, Calendar, LogOut, Edit3, ShieldCheck, Box, MapPin, Phone, Star } from "lucide-react";
import Link from "next/link";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const res = await fetch(`${config.API_BASE_URL}/Users/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
        localStorage.setItem("user", JSON.stringify(data));
      } else if (res.status === 401) {
        handleLogout();
      }
    } catch (err) {
      console.error("Lỗi fetch profile:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("user-updated"));
    router.push("/");
  };

  const isVip = user?.customerType === "Khách hàng thân thiết";
  const memberYear = user?.createdAt && new Date(user.createdAt).getFullYear() > 2000
    ? new Date(user.createdAt).getFullYear()
    : new Date().getFullYear();

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white space-y-6">
       <img src="/logo.png" className="h-12 animate-pulse" />
       <div className="w-32 h-0.5 bg-gray-100 overflow-hidden relative">
          <div className="absolute inset-0 bg-black animate-loadingProgress"></div>
       </div>
       <style jsx>{` @keyframes loading { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } } .animate-loadingProgress { animation: loading 1.5s infinite ease-in-out; } `}</style>
    </div>
  );

  return (
    <div className="bg-white min-h-screen py-24 px-6 lg:px-12 animate-fade-in">
      <div className="max-w-[1440px] mx-auto">
        
        {/* Header */}
        <div className="mb-20 text-center lg:text-left space-y-4">
           <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="space-y-4">
                 <span className="text-[10px] font-black uppercase tracking-[0.4em] text-red-600">Member Account</span>
                 <h1 className="text-5xl lg:text-7xl font-black uppercase tracking-tighter italic leading-none">THÔNG TIN CÁ NHÂN</h1>
              </div>
              <button onClick={handleLogout} className="flex items-center text-[10px] font-black uppercase tracking-widest text-red-600 hover:opacity-50 transition border-b-2 border-red-600 pb-1 italic">
                 ĐĂNG XUẤT <LogOut size={14} className="ml-2" />
              </button>
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
           
           {/* Sidebar Info */}
           <div className="space-y-12">
              {/* Avatar */}
              <div className="relative aspect-square w-48 mx-auto lg:mx-0 group">
                 <div className="absolute inset-0 bg-gray-100 animate-pulse rounded-full"></div>
                 {isVip && (
                   <div className="absolute inset-0 rounded-full z-0" style={{
                     background: 'conic-gradient(from 0deg, #dc2626, #f97316, #fbbf24, #f97316, #dc2626)',
                     padding: '3px',
                     animation: 'spin 3s linear infinite'
                   }}>
                     <div className="w-full h-full rounded-full bg-white"></div>
                   </div>
                 )}
                 <img 
                   src={user?.avatarUrl ? formatImageUrl(user.avatarUrl) : `https://ui-avatars.com/api/?name=${user?.fullName || user?.username || 'User'}&background=000&color=fff&size=200`} 
                   className="w-full h-full rounded-full border-4 border-white shadow-2xl relative z-10 object-cover" 
                   alt="Avatar"
                 />
                 <Link href="/profile/edit" className="absolute bottom-2 right-2 bg-black text-white p-3 rounded-full shadow-xl hover:scale-110 transition-transform z-20">
                    <Edit3 size={16} />
                 </Link>
              </div>

              <div className="space-y-6 text-center lg:text-left">
                 <div className="space-y-2">
                    <h2 className="text-2xl font-black uppercase tracking-tighter italic">{user?.fullName || user?.username}</h2>
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">LEVEL: {user?.role?.name || 'MEMBER'}</p>
                    
                    {/* VIP Badge */}
                    {isVip && (
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 mt-1"
                        style={{
                          background: 'linear-gradient(135deg, #dc2626, #b91c1c)',
                          borderRadius: '2px',
                        }}>
                        <Star size={10} className="text-yellow-300 fill-yellow-300" />
                        <span className="text-[9px] font-black uppercase tracking-[0.3em] text-white">
                          KHÁCH HÀNG THÂN THIẾT
                        </span>
                        <Star size={10} className="text-yellow-300 fill-yellow-300" />
                      </div>
                    )}
                 </div>
                 
                 <div className="flex flex-col space-y-3">
                    <div className="flex items-center space-x-3 text-[10px] font-black uppercase tracking-widest text-gray-400">
                       <Mail size={14} /> <span>{user?.email || 'CHƯA CẬP NHẬT'}</span>
                    </div>
                    {user?.phoneNumber && (
                       <div className="flex items-center space-x-3 text-[10px] font-black uppercase tracking-widest text-gray-400">
                          <Phone size={14} /> <span>{user?.phoneNumber}</span>
                       </div>
                    )}
                    {user?.address && (
                       <div className="flex items-center space-x-3 text-[10px] font-black uppercase tracking-widest text-gray-400">
                          <MapPin size={14} /> <span className="truncate">{user?.address}</span>
                       </div>
                    )}
                    <div className="flex items-center space-x-3 text-[10px] font-black uppercase tracking-widest text-gray-400">
                       <Calendar size={14} /> <span>THÀNH VIÊN TỪ {memberYear}</span>
                    </div>
                 </div>

                 {/* Customer Type Info Card */}
                 <div className={`p-4 border text-left ${isVip ? 'border-red-200 bg-red-50' : 'border-gray-100 bg-gray-50'}`}>
                   <p className={`text-[8px] font-black uppercase tracking-[0.2em] mb-1 ${isVip ? 'text-red-400' : 'text-gray-400'}`}>
                     Hạng thành viên
                   </p>
                   <p className={`text-[11px] font-black uppercase tracking-widest ${isVip ? 'text-red-600' : 'text-gray-600'}`}>
                     {user?.customerType === 'Mới' ? '🆕 Khách hàng mới'
                       : user?.customerType === 'Khách hàng thân thiết' ? '👑 VIP - Thân thiết'
                       : '🛍️ Khách hàng'}
                   </p>
                   {isVip && (
                     <p className="text-[8px] text-red-400 uppercase tracking-widest mt-1">
                       Đã mua {user?.completedOrdersCount}+ đơn hàng
                     </p>
                   )}
                 </div>
              </div>
           </div>

           {/* Content Sections */}
           <div className="lg:col-span-2 space-y-16">
              
              {/* Account Settings */}
              <section className="space-y-10 animate-up">
                 <div className="flex items-center justify-between border-b border-gray-100 pb-6">
                    <h3 className="text-xl font-black uppercase tracking-widest italic flex items-center">
                       <ShieldCheck size={20} className="mr-3" /> CÀI ĐẶT TÀI KHOẢN
                    </h3>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <Link href="/profile/edit" className="group p-8 border border-gray-100 bg-[#fcfcfc] hover:bg-black hover:text-white transition-all duration-500 hover:shadow-2xl hover:-translate-y-1">
                       <div className="space-y-4">
                          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 group-hover:text-gray-300">Cập nhật</p>
                          <h4 className="text-sm font-black uppercase tracking-widest">CHỈNH SỬA HỒ SƠ</h4>
                          <ArrowRight className="group-hover:translate-x-2 transition-transform" size={16} />
                       </div>
                    </Link>
                    <Link href="/profile/change-password" className="group p-8 border border-gray-100 bg-[#fcfcfc] hover:bg-black hover:text-white transition-all duration-500 hover:shadow-2xl hover:-translate-y-1">
                       <div className="space-y-4">
                          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 group-hover:text-gray-300">Bảo mật</p>
                          <h4 className="text-sm font-black uppercase tracking-widest">ĐỔI MẬT KHẨU</h4>
                          <ArrowRight className="group-hover:translate-x-2 transition-transform" size={16} />
                       </div>
                    </Link>
                 </div>
              </section>

              {/* Recent Orders Overview */}
              <section className="space-y-10 animate-up delay-200">
                 <div className="flex items-center justify-between border-b border-gray-100 pb-6">
                    <h3 className="text-xl font-black uppercase tracking-widest italic flex items-center">
                       <Box size={20} className="mr-3" /> ĐƠN HÀNG GẦN ĐÂY
                    </h3>
                    <Link href="/orders" className="text-[10px] font-black uppercase tracking-widest underline underline-offset-8">XEM TẤT CẢ</Link>
                 </div>
                 <div className="bg-[#fcfcfc] border border-gray-100 p-12 text-center space-y-6">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 leading-relaxed italic">
                       Kiểm tra trạng thái các đơn hàng Streetwear <br/> mới nhất của bạn tại đây.
                    </p>
                    <Link href="/orders" className="btn-secondary inline-flex !py-4 px-12">LỊCH SỬ ĐƠN HÀNG</Link>
                 </div>
              </section>
           </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

const ArrowRight = ({ className, size }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
);
