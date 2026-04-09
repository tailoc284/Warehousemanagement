"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import config from "@/utils/config";
import { Package, ChevronRight, Clock, CheckCircle2, XCircle, Truck, ArrowRight, Box } from "lucide-react";
import Link from "next/link";

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      fetchOrders(parsedUser.id);
    } else {
      router.push("/login");
    }
  }, [router]);

  const fetchOrders = async (userId) => {
    try {
      const res = await fetch(`${config.API_BASE_URL}/Orders`);
      const data = await res.json();
      if (Array.isArray(data)) {
        const userOrders = data.filter(o => o.userId === userId).sort((a, b) => b.id - a.id);
        setOrders(userOrders);
      }
    } catch (err) {
      console.error("❌ Lỗi tải đơn hàng:", err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "pending": return { icon: <Clock size={12} />, bg: "bg-gray-100", text: "text-gray-600", label: "ĐANG CHỜ" };
      case "confirmed": return { icon: <CheckCircle2 size={12} />, bg: "bg-black", text: "text-white", label: "ĐÃ XÁC NHẬN" };
      case "shipping": return { icon: <Truck size={12} />, bg: "bg-blue-500", text: "text-white", label: "ĐANG GIAO" };
      case "completed": return { icon: <CheckCircle2 size={12} />, bg: "bg-green-600", text: "text-white", label: "HOÀN THÀNH" };
      case "cancelled": return { icon: <XCircle size={12} />, bg: "bg-red-600", text: "text-white", label: "ĐÃ HỦY" };
      default: return { icon: <Clock size={12} />, bg: "bg-gray-100", text: "text-gray-600", label: status?.toUpperCase() };
    }
  };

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
                 <span className="text-[10px] font-black uppercase tracking-[0.4em] text-red-600">Purchase History</span>
                 <h1 className="text-5xl lg:text-7xl font-black uppercase tracking-tighter italic leading-none">ĐƠN HÀNG CỦA TÔI</h1>
              </div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 max-w-xs leading-relaxed">
                 Quản lý và theo dõi trạng thái các đơn hàng Streetwear của bạn tại Trapstar.
              </p>
           </div>
        </div>

        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-40 space-y-10 border-t border-gray-100 animate-up">
            <div className="w-32 h-32 border-4 border-dashed border-gray-100 rounded-full flex items-center justify-center text-gray-200">
               <Box size={56} strokeWidth={1} />
            </div>
            <p className="text-sm font-black uppercase tracking-[0.4em] text-gray-300 italic">Bạn chưa có lịch sử mua hàng</p>
            <Link href="/san-pham" className="btn-primary">BẮT ĐẦU MUA SẮM</Link>
          </div>
        ) : (
          <div className="space-y-12">
            {orders.map((order, index) => {
              const status = getStatusStyle(order.status);
              return (
                <div key={order.id} className="group border border-gray-100 bg-[#fcfcfc] animate-up" style={{ animationDelay: `${index * 100}ms` }}>
                  <div className="p-8 lg:p-12 flex flex-col md:flex-row md:items-center justify-between gap-12">
                    <div className="space-y-8 flex-grow">
                      <div className="flex flex-wrap items-center gap-6">
                        <span className="text-3xl font-black tracking-tighter uppercase italic">ORDER #{order.id}</span>
                        <div className={`flex items-center space-x-2 px-5 py-2 text-[9px] font-black uppercase tracking-widest shadow-xl ${status.bg} ${status.text}`}>
                          {status.icon}
                          <span>{status.label}</span>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                        <div className="space-y-1">
                          <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest italic">NGÀY ĐẶT</p>
                          <p className="text-xs font-black uppercase tracking-tight">{new Date(order.orderDate).toLocaleDateString("vi-VN")}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest italic">TỔNG CỘNG</p>
                          <p className="text-xs font-black italic tracking-tighter text-red-600">{order.totalAmount?.toLocaleString("vi-VN")}₫</p>
                        </div>
                        <div className="lg:col-span-2 space-y-1">
                          <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest italic">ĐỊA CHỈ GIAO HÀNG</p>
                          <p className="text-xs font-black uppercase tracking-tight truncate max-w-md">{order.shippingAddress}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-4 min-w-[200px]">
                       <Link 
                        href={`/orders/${order.id}`}
                        className="btn-primary !py-4"
                       >
                         CHI TIẾT <ArrowRight size={14} className="ml-2" />
                       </Link>
                    </div>
                  </div>

                  {/* Quick Product Preview */}
                  <div className="bg-white px-8 lg:px-12 py-6 flex items-center gap-6 border-t border-gray-50 overflow-x-auto custom-scrollbar">
                    {order.orderDetails?.map((detail, idx) => (
                      <div key={idx} className="flex-shrink-0 w-16 h-24 bg-gray-50 border border-gray-100 shadow-sm relative group/img">
                        <img 
                          src={detail.productVariant?.product?.image || "/logo.png"} 
                          className="w-full h-full object-contain grayscale group-hover/img:grayscale-0 transition-all duration-500" 
                          alt="Product" 
                        />
                        <span className="absolute -top-2 -right-2 bg-black text-white text-[8px] font-black w-5 h-5 flex items-center justify-center italic">x{detail.quantity}</span>
                      </div>
                    ))}
                    <div className="ml-auto flex items-center text-[9px] font-black uppercase tracking-[0.3em] text-gray-400 italic">
                       {order.orderDetails?.length} SẢN PHẨM • THANH TOÁN: {order.paymentMethod}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <style jsx>{`
         .custom-scrollbar::-webkit-scrollbar { height: 2px; }
         .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
         .custom-scrollbar::-webkit-scrollbar-thumb { background: #eee; }
      `}</style>
    </div>
  );
}
