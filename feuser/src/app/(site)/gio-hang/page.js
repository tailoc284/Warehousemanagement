"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import config, { formatImageUrl } from "@/utils/config";
import { Trash2, ChevronLeft, ChevronRight, X, ShoppingBag, ArrowRight } from "lucide-react";
import Link from "next/link";
import CartImage from "@/app/_components/CartImage";

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  const [isClient, setIsClient] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState([]);

  useEffect(() => {
    setIsClient(true);
    fetch(`${config.API_BASE_URL}/Products?pageSize=4`)
      .then(res => res.json())
      .then(data => setRelatedProducts(data.slice(0, 4)))
      .catch(err => console.error("Error fetching related:", err));
  }, []);

  useEffect(() => {
    if (!isClient) return;
    const saved = JSON.parse(localStorage.getItem("cart")) || [];
    setCart(saved);
  }, [isClient]);

  useEffect(() => {
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    setTotal(totalPrice);
    if (isClient) {
      localStorage.setItem("cart", JSON.stringify(cart));
      window.dispatchEvent(new Event("cart-updated"));
    }
  }, [cart, isClient]);

  const updateQuantity = (id, size, newQty) => {
    setCart((prev) =>
      prev.map((item) => (item.id === id && item.size === size ? { ...item, quantity: Math.max(1, newQty) } : item))
    );
  };

  const removeItem = (id, size) => {
     setCart((prev) => prev.filter((item) => !(item.id === id && item.size === size)));
  };

  if (!isClient) return (
    <div className="h-screen flex items-center justify-center bg-white">
       <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black"></div>
    </div>
  );

  return (
    <div className="bg-white min-h-screen py-24 animate-fade-in">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
        
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12 mb-20">
           <div className="space-y-4">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-red-600">Shopping Cart</span>
              <h1 className="text-5xl lg:text-7xl font-black uppercase tracking-tighter italic leading-none">GIỎ HÀNG CỦA BẠN</h1>
           </div>
           <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 max-w-xs leading-relaxed text-right">
              Mọi đơn hàng trên 12.000.000₫ đều được miễn phí vận chuyển trên toàn quốc.
           </p>
        </div>

        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-40 space-y-10 border-t border-gray-100 animate-up">
            <div className="w-32 h-32 border-4 border-dashed border-gray-100 rounded-full flex items-center justify-center text-gray-200">
               <ShoppingBag size={56} strokeWidth={1} />
            </div>
            <p className="text-sm font-black uppercase tracking-[0.4em] text-gray-300 italic">Giỏ hàng của bạn đang trống</p>
            <Link href="/san-pham" className="btn-primary">BẮT ĐẦU MUA SẮM</Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-20">
            {/* Left: Cart Items */}
            <div className="lg:w-[65%] space-y-12">
               <div className="hidden lg:grid grid-cols-6 border-b border-gray-100 pb-6 text-[10px] font-black uppercase tracking-widest text-gray-400 italic">
                  <div className="col-span-3">SẢN PHẨM</div>
                  <div className="text-center">SỐ LƯỢNG</div>
                  <div className="text-center">GIÁ TIỀN</div>
                  <div className="text-right">XÓA</div>
               </div>

               <div className="divide-y divide-gray-50 border-b border-gray-100">
                  {cart.map((item, idx) => (
                    <div key={`${item.id}-${item.size}-${idx}`} className="grid grid-cols-1 lg:grid-cols-6 items-center py-10 group animate-up" style={{ animationDelay: `${idx * 100}ms` }}>
                      <div className="col-span-3 flex items-center space-x-8">
                        <div className="w-24 h-32 bg-gray-50 flex-shrink-0 border border-gray-100 shadow-sm group-hover:shadow-2xl transition-all duration-500 overflow-hidden relative">
                           <CartImage item={item} className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-700" alt={item.name} />
                        </div>
                        <div className="space-y-2">
                           <h3 className="text-xs font-black uppercase tracking-widest group-hover:text-red-600 transition-colors">{item.name}</h3>
                           <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest italic">{item.size || "M"} • {item.color || "ORIGINAL"}</p>
                           <p className="text-xs font-black italic tracking-tighter text-gray-500">{item.price?.toLocaleString("vi-VN")}₫</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-center py-6 lg:py-0">
                        <div className="flex items-center border border-gray-100 bg-gray-50/50 p-1">
                           <button onClick={() => updateQuantity(item.id, item.size, item.quantity - 1)} className="w-10 h-10 flex items-center justify-center hover:bg-black hover:text-white transition duration-500"><ChevronLeft size={12} /></button>
                           <span className="w-12 text-center text-xs font-black">{item.quantity}</span>
                           <button onClick={() => updateQuantity(item.id, item.size, item.quantity + 1)} className="w-10 h-10 flex items-center justify-center hover:bg-black hover:text-white transition duration-500"><ChevronRight size={12} /></button>
                        </div>
                      </div>

                      <div className="text-center font-black italic tracking-tighter text-lg py-4 lg:py-0">
                        {(item.price * item.quantity).toLocaleString("vi-VN")}₫
                      </div>

                      <div className="text-right">
                        <button onClick={() => removeItem(item.id, item.size)} className="p-3 text-gray-300 hover:text-red-600 hover:bg-red-50 rounded-full transition-all duration-500">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
               </div>

               <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-8">
                  <Link href="/san-pham" className="flex items-center text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black transition group">
                     <ChevronLeft size={16} className="mr-2 group-hover:-translate-x-2 transition-transform" /> TIẾP TỤC MUA SẮM
                  </Link>
                  <button onClick={() => setCart([])} className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-red-600 transition-colors">
                     XÓA TOÀN BỘ GIỎ HÀNG
                  </button>
               </div>
            </div>

            {/* Right: Summary Box */}
            <div className="lg:w-[35%]">
               <div className="bg-[#fcfcfc] border border-gray-100 p-10 lg:p-12 space-y-10 sticky top-32 animate-fade-in shadow-sm">
                  <h3 className="text-2xl font-black uppercase italic tracking-tighter border-b border-gray-100 pb-6">TỔNG ĐƠN HÀNG</h3>
                  
                  <div className="space-y-6">
                     <div className="flex justify-between text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                        <span>Tạm tính</span>
                        <span className="text-black">{total.toLocaleString("vi-VN")}₫</span>
                     </div>
                     <div className="flex justify-between text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                        <span>Vận chuyển</span>
                        <span className="text-black">FREE</span>
                     </div>
                     <div className="pt-6 border-t border-gray-100 flex justify-between items-center">
                        <span className="text-xs font-black uppercase tracking-[0.3em]">TỔNG CỘNG</span>
                        <span className="text-4xl font-black italic tracking-tighter">{total.toLocaleString("vi-VN")}₫</span>
                     </div>
                  </div>
                  
                  <div className="space-y-4 pt-4">
                     <button 
                       onClick={() => router.push("/thanh-toan")}
                       className="btn-primary w-full !py-6 text-xs shadow-2xl"
                     >
                       THANH TOÁN NGAY <ArrowRight size={16} className="ml-2" />
                     </button>
                     <p className="text-[8px] font-black uppercase tracking-widest text-gray-400 text-center px-8 leading-relaxed">
                        Thanh toán an toàn qua VNPAY hoặc COD. Đảm bảo quyền lợi khách hàng 100%.
                     </p>
                  </div>
               </div>
            </div>
          </div>
        )}

        {/* RELATED PRODUCTS / CROSS-SELL */}
        {relatedProducts.length > 0 && cart.length > 0 && (
          <div className="mt-32 pt-20 border-t border-gray-100 space-y-16 animate-up">
            <div className="flex flex-col items-center space-y-4 text-center">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 italic">Complete your look</span>
              <h2 className="text-4xl lg:text-5xl font-black uppercase italic tracking-tighter">KHÁCH HÀNG KHÁC CŨNG MUA</h2>
            </div>
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {relatedProducts.map((item, index) => (
                <div
                  key={item.id}
                  className="group cursor-pointer space-y-6"
                  onClick={() => router.push(`/san-pham/${item.id}`)}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-gray-50 border border-gray-100 shadow-sm group-hover:shadow-2xl transition-all duration-700">
                    <img
                      src={formatImageUrl(item.image)}
                      alt={item.name}
                      className="w-full h-full object-contain group-hover:scale-105 transition duration-[2000ms]"
                    />
                  </div>
                  <div className="text-center space-y-2">
                     <h3 className="font-black text-[11px] uppercase tracking-widest group-hover:text-red-600 transition truncate px-4">{item.name}</h3>
                     <p className="text-sm font-black italic tracking-tighter text-gray-500">
                       {Number(item.price).toLocaleString("vi-VN")}₫
                     </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
