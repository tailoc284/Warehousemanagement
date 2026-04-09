"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatImageUrl } from "@/utils/config";
import { ArrowRight, Flame, Clock, Zap, Cpu, Server, Database, GitMerge } from "lucide-react";

export default function ProductSale({ products = [] }) {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const [showFlowModal, setShowFlowModal] = useState(false);
  const [selectedFlowProduct, setSelectedFlowProduct] = useState(null);
  const [decrements, setDecrements] = useState({});

  // Load local stock decrements on mount
  useEffect(() => {
    const saved = localStorage.getItem("purchasedStockDecrements");
    if (saved) {
      try {
        setDecrements(JSON.parse(saved));
      } catch (e) {
        console.error("Error parsing stock decrements:", e);
      }
    }
  }, []);

  // Countdown timer to end of day
  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const endOfToday = new Date();
      endOfToday.setHours(23, 59, 59, 999);
      const diff = endOfToday.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft({ hours, minutes, seconds });
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!Array.isArray(products) || products.length === 0) return null;

  // Process products with database discount and stock levels
  const processedProducts = products.slice(0, 8).map((product, index) => {
    const originalPrice = Number(product.price);
    
    // Use the actual discount price from database if present, otherwise default to a fallback
    const salePrice = product.discountPrice && product.discountPrice > 0
      ? Number(product.discountPrice)
      : Math.round(originalPrice * 0.8);

    const discount = originalPrice > 0 
      ? Math.round(((originalPrice - salePrice) / originalPrice) * 100)
      : 20;

    // Get actual stock from database (sum of variants)
    const dbStock = product.productVariants && product.productVariants.length > 0
      ? product.productVariants.reduce((sum, v) => sum + v.totalStock, 0)
      : (index === 1 ? 1 : 15); // fallback if no variants

    const totalStock = 50;
    const currentStock = dbStock;
    const isCriticalStock = currentStock === 1;

    return {
      ...product,
      discount,
      originalPrice,
      salePrice,
      currentStock,
      totalStock,
      isCriticalStock
    };
  });

  return (
    <section className="py-40 px-6 lg:px-12 bg-[#fafafa]">
      <div className="max-w-[1440px] mx-auto">
        
        {/* Header with Title and Countdown */}
        <div className="flex flex-col lg:flex-row justify-between items-center lg:items-end mb-24 gap-8">
          <div className="space-y-6 text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start space-x-3 text-red-600">
              <Flame size={20} className="animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-[0.5em] italic">Limited Drops</span>
            </div>
            <h2 className="text-6xl lg:text-9xl font-black uppercase tracking-tighter italic leading-none">HOT <br className="hidden lg:block"/> DEALS</h2>
          </div>

          <div className="flex flex-col items-center lg:items-end space-y-6">
            {/* COUNTDOWN TIMER */}
            <div className="flex items-center space-x-4 bg-black text-white p-4 px-6 rounded-sm shadow-2xl border border-white/10">
              <Clock size={16} className="text-red-500 animate-spin-slow" />
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Kết Thúc Trong:</span>
              <div className="flex space-x-2 text-sm font-black italic tracking-tighter">
                <span className="bg-neutral-900 px-2 py-1 text-red-500 rounded border border-white/5">{String(timeLeft.hours).padStart(2, '0')}h</span>
                <span className="text-gray-600">:</span>
                <span className="bg-neutral-900 px-2 py-1 text-red-500 rounded border border-white/5">{String(timeLeft.minutes).padStart(2, '0')}m</span>
                <span className="text-gray-600">:</span>
                <span className="bg-neutral-900 px-2 py-1 text-red-500 rounded border border-white/5">{String(timeLeft.seconds).padStart(2, '0')}s</span>
              </div>
            </div>

            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 max-w-xs text-center lg:text-right italic">SỞ HỮU NGAY NHỮNG ITEM ĐÌNH ĐÁM VỚI MỨC GIÁ ƯU ĐÃI NHẤT TRONG MÙA NÀY.</p>
            <Link href="/outlet" className="btn-secondary !py-4 group">
               XEM TẤT CẢ <ArrowRight size={14} className="ml-2 group-hover:translate-x-2 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-12 gap-y-24">
          {processedProducts.map((product, index) => {
            const imageUrl = formatImageUrl(product.image || product.imageUrl);
            const percentLeft = (product.currentStock / product.totalStock) * 100;

            return (
              <div 
                key={`${product.id}-${index}`} 
                className="group flex flex-col space-y-6 animate-up" 
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="relative aspect-[3/4] bg-white overflow-hidden border border-gray-100 shadow-sm group-hover:shadow-[0_50px_100px_rgba(255,0,0,0.1)] transition-all duration-700">
                  <Link href={`/san-pham/${product.id}?flashsale=1&discount=${product.discount}&salePrice=${product.salePrice}`} className="block h-full">
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="absolute inset-0 w-full h-full object-contain p-4 transition-transform duration-[2000ms] group-hover:scale-110 grayscale-[0.4] group-hover:grayscale-0"
                    />
                    
                    {/* Discount Label */}
                    <div className="absolute top-6 left-6">
                       <span className="bg-red-600 text-white text-[9px] font-black uppercase tracking-widest px-5 py-2 italic shadow-2xl animate-pulse">
                          -{product.discount}%
                       </span>
                    </div>

                     {/* Stock Alert Badge */}
                     <div className="absolute bottom-6 left-6 right-6">
                       {product.currentStock <= 0 ? (
                         <div className="bg-gray-500/85 backdrop-blur-md text-white text-[8px] font-black uppercase tracking-widest px-3 py-2.5 text-center rounded shadow-lg border border-gray-600">
                           HẾT HÀNG
                         </div>
                       ) : product.isCriticalStock ? (
                         <div 
                           onClick={(e) => {
                             e.preventDefault();
                             e.stopPropagation();
                             setSelectedFlowProduct(product);
                             setShowFlowModal(true);
                           }}
                           className="flex items-center justify-center space-x-2 bg-red-600 hover:bg-black text-white text-[8px] font-black uppercase tracking-widest px-3 py-2.5 rounded shadow-2xl transition duration-300 cursor-pointer animate-bounce border border-red-500"
                         >
                           <Zap size={10} className="fill-current text-yellow-300 animate-pulse" />
                           <span>CHỈ CÒN 1 SP - XEM FLOW ⚡</span>
                         </div>
                       ) : (
                         <div className="bg-black/80 backdrop-blur-md text-white text-[8px] font-black uppercase tracking-widest px-3 py-2.5 text-center rounded border border-white/5">
                           Còn lại {product.currentStock} sp
                         </div>
                       )}
                     </div>
                   </Link>
                 </div>
 
                 <div className="text-center space-y-3 px-4">
                   <Link href={`/san-pham/${product.id}?flashsale=1&discount=${product.discount}&salePrice=${product.salePrice}`}>
                     <h3 className="text-[12px] font-black uppercase tracking-tight group-hover:text-red-600 transition-colors truncate italic leading-tight">
                       {product.name}
                     </h3>
                   </Link>
                   <div className="flex flex-col items-center space-y-2">
                     <div className="flex items-center justify-center space-x-4">
                         <span className="text-sm font-black italic tracking-tighter text-red-600">
                           {Number(product.salePrice).toLocaleString("vi-VN")}₫
                         </span>
                         <span className="text-[10px] font-bold text-gray-300 line-through tracking-tighter">
                           {Number(product.originalPrice).toLocaleString("vi-VN")}₫
                         </span>
                     </div>
 
                     {/* Progress Bar */}
                     <div className="w-full space-y-1">
                       <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                         <div 
                           className={`h-full transition-all duration-1000 ${product.currentStock <= 0 ? 'bg-gray-450' : product.isCriticalStock ? 'bg-red-600 animate-pulse' : 'bg-black'}`}
                           style={{ width: `${percentLeft}%` }}
                         />
                       </div>
                       <div className="flex justify-between items-center text-[7px] font-black text-gray-400 uppercase tracking-widest italic pt-0.5">
                         <span>Đã bán {product.totalStock - product.currentStock}</span>
                         <span>{product.currentStock <= 0 ? 'HẾT HÀNG' : `${product.currentStock} còn lại`}</span>
                       </div>
                     </div>
                   </div>
                 </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SYSTEM ARCHITECTURE INTERACTIVE FLOW MODAL (Shopee High Concurrency Style) */}
      {showFlowModal && selectedFlowProduct && (
        <div 
          className="fixed inset-0 z-[300] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 md:p-6"
          onClick={() => {
            setShowFlowModal(false);
            setSelectedFlowProduct(null);
          }}
        >
          <div 
            className="bg-[#0f0f12] text-white max-w-4xl w-full relative overflow-hidden shadow-2xl animate-slideUp border border-white/10 rounded-lg p-6 md:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button 
              onClick={() => {
                setShowFlowModal(false);
                setSelectedFlowProduct(null);
              }}
              className="absolute top-6 right-6 text-gray-400 hover:text-white transition duration-300 w-10 h-10 flex items-center justify-center rounded-full bg-white/5"
            >
              ✕
            </button>

            {/* Modal Content */}
            <div className="space-y-8">
              <div className="space-y-2 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start space-x-3 text-red-500">
                  <Cpu size={20} className="animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-[0.4em] italic">High Concurrency Flash Sale Architecture</span>
                </div>
                <h3 className="text-xl md:text-3xl font-black uppercase italic tracking-tighter">
                  CƠ CHẾ GIỮ KHO & XỬ LÝ CONCURRENCY KHI CÒN 1 SẢN PHẨM
                </h3>
                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">
                  Bảo vệ chống giật kho / quá bán hàng (Over-selling protection - Shopee System Design)
                </p>
              </div>

              {/* Product preview card in modal */}
              <div className="flex items-center space-x-6 bg-white/5 p-4 rounded border border-white/5">
                <div className="relative w-16 h-20 overflow-hidden rounded bg-white">
                  <img src={formatImageUrl(selectedFlowProduct.image)} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="font-black text-sm uppercase tracking-wide">{selectedFlowProduct.name}</h4>
                  <p className="text-xs text-red-500 font-bold mt-1">Chỉ còn 1 sản phẩm duy nhất trong kho Flash Sale!</p>
                </div>
              </div>

              {/* System Flow Diagram */}
              <div className="bg-black/50 p-6 rounded border border-white/5 overflow-x-auto">
                <div className="min-w-[650px] flex justify-between items-center relative py-6">
                  {/* Background line */}
                  <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-red-600 via-yellow-500 to-green-500 transform -translate-y-1/2 -z-10 opacity-30" />

                  {/* Steps */}
                  {[
                    { icon: Zap, label: "Frontend", desc: "User clicks Buy" },
                    { icon: Server, label: "API Gateway", desc: "Rate limiting / Routing" },
                    { icon: Server, label: "Order Service", desc: "Create order handler" },
                    { icon: Cpu, label: "Redis Atomic Lock", desc: "DECRBY check stock == 1" },
                    { icon: GitMerge, label: "Kafka Message Q", desc: "Asynchronous enqueue" },
                    { icon: Database, label: "Product DB", desc: "Sync inventory update" }
                  ].map((step, idx) => (
                    <div key={idx} className="flex flex-col items-center space-y-3 z-10 w-24 text-center">
                      <div className="w-12 h-12 rounded-full bg-neutral-900 border border-white/10 flex items-center justify-center hover:scale-110 hover:border-red-500 transition duration-300 shadow-2xl relative group">
                        <step.icon size={20} className="text-red-500 group-hover:text-yellow-400 transition" />
                        <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[8px] font-black w-5 h-5 rounded-full flex items-center justify-center">
                          {idx + 1}
                        </span>
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-wider">{step.label}</p>
                        <p className="text-[8px] text-gray-400 tracking-tight mt-1">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Explanation Text */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[10px] uppercase tracking-wide leading-relaxed font-bold">
                <div className="bg-white/5 p-5 rounded border border-white/5 space-y-3">
                  <h5 className="text-red-500 font-black">1. REDIS ATOMIC DECREMENT (LOCK)</h5>
                  <p className="text-gray-400 font-normal normal-case">
                    Khi số lượng sản phẩm chỉ còn 1, hàng triệu người click mua cùng lúc sẽ tạo ra hiện tượng High-Concurrency. Hệ thống sử dụng <strong>StackExchange.Redis (IRedisService)</strong> thực hiện lệnh giảm tồn kho nguyên tử (Atomic Decrement) qua Redis:
                  </p>
                  <pre className="bg-black text-[9px] p-2 text-yellow-500 font-mono rounded overflow-x-auto">
                    {"long remaining = await _redisService.DecrementAsync(\"flashsale_stock_{id}\");\nif (remaining < 0) { throw new Exception(\"Hết hàng!\"); }"}
                  </pre>
                  <p className="text-gray-400 font-normal normal-case">
                    Chỉ duy nhất 1 người dùng thành công nhận giá trị <code className="text-yellow-500">remaining = 0</code>, các người dùng khác sẽ nhận giá trị <code className="text-yellow-500">&lt; 0</code> và bị từ chối ngay lập tức tại RAM, giải phóng gánh nặng cho Database.
                  </p>
                </div>

                <div className="bg-white/5 p-5 rounded border border-white/5 space-y-3">
                  <h5 className="text-green-500 font-black">2. KAFKA QUEUE & DB SYNC (ASYNCHRONOUS)</h5>
                  <p className="text-gray-400 font-normal normal-case">
                    Sau khi người dùng may mắn trừ kho thành công trên Redis, một message chứa thông tin Order sẽ được gửi bất đồng bộ vào <strong>Kafka/RabbitMQ message queue</strong>. 
                  </p>
                  <p className="text-gray-400 font-normal normal-case">
                    <strong>Product Service</strong> ở phía backend sẽ consume message này từ hàng đợi và tiến hành ghi xuống cơ sở dữ liệu SQL Server để hoàn tất cập nhật tồn kho vật lý và trạng thái đơn hàng. Phương pháp này giúp hệ thống đạt throughput cực cao giống mô hình Shopee.
                  </p>
                  <div className="pt-2 border-t border-white/5 flex items-center space-x-2 text-yellow-500">
                    <Zap size={12} />
                    <span>Hệ thống backend đã tích hợp Redis Service để phục vụ cơ chế này!</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
