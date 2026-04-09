"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import { formatImageUrl } from "@/utils/config";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function Slider({ banners = [] }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!banners || banners.length === 0) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length);
    }, 5000); 
    return () => clearInterval(timer);
  }, [banners]);

  if (!banners || banners.length === 0) {
    return (
      <div className="w-full h-[500px] lg:h-[700px] bg-[#f5f5f5] flex items-center justify-center">
         <div className="animate-pulse flex flex-col items-center">
            <div className="w-48 h-10 bg-gray-200 mb-4"></div>
            <div className="w-32 h-4 bg-gray-100"></div>
         </div>
      </div>
    );
  }

  const prevSlide = () => setCurrent((prev) => (prev - 1 + banners.length) % banners.length);
  const nextSlide = () => setCurrent((prev) => (prev + 1) % banners.length);

  return (
    <div className="relative w-full h-[500px] lg:h-[800px] overflow-hidden group bg-white">
      <div
        className="flex h-full transition-transform duration-[1500ms] cubic-bezier(0.4, 0, 0.2, 1)"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {banners.map((banner, index) => (
          <div key={index} className="w-full h-full flex-shrink-0 relative">
            <Image
              src={formatImageUrl(banner.image || banner.imageUrl)}
              alt={banner.title || "Banner"}
              fill
              className="object-cover grayscale-[0.3] brightness-[0.9]"
              priority={index === 0}
            />
            
            {/* Overlay Text - TRAPSTAR STYLE */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 pointer-events-none">
               <div className="bg-black text-white px-8 py-2 text-xs font-black uppercase tracking-[0.4em] italic mb-6 animate-fadeInUp">
                  TRAPSTAR ®
               </div>
               <h1 
                  className="text-white text-5xl md:text-9xl font-black uppercase tracking-tighter italic leading-[0.8] mix-blend-difference animate-scaleIn"
               >
                 {banner.title || "NEW COLLECTION"}
               </h1>
               <div className="pt-12 pointer-events-auto">
                  <Link href="/san-pham" className="group/btn relative px-12 py-5 bg-white text-black font-black text-xs tracking-widest uppercase flex items-center shadow-2xl hover:bg-black hover:text-white transition-all duration-500 overflow-hidden">
                    <span className="relative z-10 flex items-center">KHÁM PHÁ NGAY <ArrowRight size={16} className="ml-2 group-hover/btn:translate-x-2 transition-transform" /></span>
                  </Link>
               </div>
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <button onClick={prevSlide} className="absolute top-1/2 left-8 -translate-y-1/2 text-black/20 hover:text-black p-2 transition-all duration-300 opacity-0 group-hover:opacity-100">
        <ChevronLeft size={40} strokeWidth={1} />
      </button>
      <button onClick={nextSlide} className="absolute top-1/2 right-8 -translate-y-1/2 text-black/20 hover:text-black p-2 transition-all duration-300 opacity-0 group-hover:opacity-100">
        <ChevronRight size={40} strokeWidth={1} />
      </button>

      {/* Progress Bars */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex space-x-6">
         {banners.map((_, i) => (
           <button 
              key={i} 
              onClick={() => setCurrent(i)}
              className="group py-4"
           >
              <div className={`h-[2px] transition-all duration-700 ${current === i ? 'w-24 bg-black' : 'w-12 bg-black/10 group-hover:bg-black/30'}`} />
           </button>
         ))}
      </div>

      <style jsx>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
        .animate-fadeInUp { animation: fadeInUp 1s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .animate-scaleIn { animation: scaleIn 1.5s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
      `}</style>
    </div>
  );
}
