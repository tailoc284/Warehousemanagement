"use client";

import { useState, useEffect } from "react";
import config from "@/utils/config";
import Slider from "@/app/_components/Slider";
import ProductNew from "@/app/_components/ProductNew";
import ProductSale from "@/app/_components/ProductSale";
import PostNew from "@/app/_components/PostNew";
import Link from "next/link";
import { ArrowRight, Instagram, Facebook, Youtube, MapPin } from "lucide-react";

export default function Home() {
  const [data, setData] = useState({
    banners: [],
    productsNew: [],
    productsSale: [],
    posts: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchHomeData() {
      try {
        setLoading(true);
        const res = await fetch(`${config.API_BASE_URL}/Home`);
        if (res.ok) {
          const homeData = await res.json();
          setData({
            banners: homeData.banners || [],
            productsNew: homeData.productsNew || [],
            productsSale: homeData.productsSale || [],
            posts: homeData.posts || [],
          });
        }
      } catch (err) {
        console.error("❌ Lỗi fetch data home:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchHomeData();
  }, []);

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-white space-y-4">
       <img src="/logo.png" className="h-12 animate-pulse" />
       <div className="w-48 h-0.5 bg-gray-100 relative overflow-hidden">
          <div className="absolute inset-0 bg-black animate-loadingProgress"></div>
       </div>
       <style jsx>{`
          @keyframes loading { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
          .animate-loadingProgress { animation: loading 1.5s infinite ease-in-out; }
       `}</style>
    </div>
  );

  return (
    <div className="space-y-0 overflow-hidden bg-white">
      
      {/* HERO SLIDER */}
      <Slider banners={data.banners} />

      {/* NEW ARRIVALS */}
      <ProductNew products={data.productsNew} />

      {/* TRENDING SECTION - BANNER BREAK */}
      <section className="relative h-[400px] lg:h-[600px] overflow-hidden group">
         <img 
            src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=1600" 
            className="w-full h-full object-cover transition-transform duration-[2000ms] group-hover:scale-110 grayscale" 
         />
         <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-center p-6">
            <h2 className="text-white text-4xl lg:text-8xl font-black italic tracking-tighter leading-none mb-8 animate-up">
               STREET STYLE <br/> EVOLUTION
            </h2>
            <Link href="/san-pham" className="btn-primary !bg-white !text-black !border-white hover:!bg-black hover:!text-white">
               Khám phá ngay <ArrowRight size={16} className="ml-2" />
            </Link>
         </div>
      </section>

      {/* BEST SELLERS / SALE */}
      <ProductSale products={data.productsSale} />

      {/* SHOWROOM PREVIEW */}
      <section className="py-24 bg-[#f8f8f8]">
         <div className="max-w-[1440px] mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
            <div className="space-y-8 animate-up">
               <span className="text-[10px] font-black uppercase tracking-[0.4em] text-red-600">Our Showrooms</span>
               <h2 className="text-5xl lg:text-7xl font-black italic tracking-tighter leading-none">TRAPSTAR <br/> WORLDWIDE</h2>
               <p className="text-sm text-gray-500 font-medium leading-relaxed max-w-md uppercase tracking-wider">
                  Trải nghiệm trực tiếp phong cách Streetwear tại hệ thống showroom hiện đại trên toàn quốc.
               </p>
               <div className="flex flex-col space-y-4">
                  <div className="flex items-start space-x-4">
                     <MapPin className="mt-1" size={20} />
                     <div>
                        <p className="text-xs font-black uppercase tracking-widest">Hồ Chí Minh</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">561 Sư Vạn Hạnh, Quận 10</p>
                     </div>
                  </div>
                  <div className="flex items-start space-x-4">
                     <MapPin className="mt-1" size={20} />
                     <div>
                        <p className="text-xs font-black uppercase tracking-widest">Hà Nội</p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Aeon Mall Hà Đông</p>
                     </div>
                  </div>
               </div>
               <Link href="/gioi-thieu" className="btn-secondary w-fit mt-8">Tìm cửa hàng gần nhất</Link>
            </div>
            <div className="relative aspect-square lg:aspect-video overflow-hidden shadow-2xl">
               <img src="/images/streetwear_showroom.png" className="w-full h-full object-cover hover:scale-105 transition-transform duration-1000" />
            </div>
         </div>
      </section>

      {/* LATEST NEWS */}
      <PostNew posts={data.posts} />

      {/* INSTAGRAM FEED PLACEHOLDER */}
      <section className="py-24 border-t border-gray-100">
         <div className="max-w-[1440px] mx-auto px-6 lg:px-12 text-center space-y-12">
            <div className="space-y-4">
               <div className="flex items-center justify-center space-x-4 mb-4">
                  <Instagram size={24} />
                  <span className="text-xs font-black uppercase tracking-[0.4em]">@trapstar_vn</span>
               </div>
               <h3 className="text-3xl lg:text-5xl font-black italic tracking-tighter uppercase">#TrapstarStyle</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
               {[
                 "/images/streetwear/1.png",
                 "/images/streetwear/2.png",
                 "/images/streetwear/3.png",
                 "/images/streetwear/4.png",
                 "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=400&q=80",
                 "https://images.unsplash.com/photo-1509319117193-57bab727e09d?w=400&q=80"
               ].map((src, i) => (
                  <div key={i} className="aspect-square bg-gray-100 overflow-hidden relative group cursor-pointer">
                     <img src={src} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                     <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Instagram className="text-white" size={20} />
                     </div>
                  </div>
               ))}
            </div>
         </div>
      </section>
    </div>
  );
}
