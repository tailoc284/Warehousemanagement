"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { formatImageUrl } from "@/utils/config";
import { ArrowRight, ShoppingBag } from "lucide-react";

export default function ProductNew({ products = [] }) {
  if (!Array.isArray(products) || products.length === 0) return null;

  return (
    <section className="py-32 px-6 lg:px-12 bg-white">
      <div className="max-w-[1440px] mx-auto">
        <div className="flex flex-col lg:flex-row justify-between items-center lg:items-end mb-24 gap-8">
           <div className="space-y-4 text-center lg:text-left">
              <span className="text-[10px] font-black uppercase tracking-[0.6em] text-red-600 italic">Seasonal Drop</span>
              <h2 className="text-5xl lg:text-8xl font-black uppercase tracking-tighter italic leading-none">NEW <br className="hidden lg:block"/> ARRIVALS</h2>
           </div>
           <Link href="/san-pham" className="group flex items-center text-[10px] font-black uppercase tracking-[0.3em] hover:text-red-600 transition-all duration-500">
              KHÁM PHÁ TẤT CẢ <ArrowRight size={16} className="ml-4 group-hover:translate-x-3 transition-transform" />
           </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-12 gap-y-24">
          {products.slice(0, 8).map((product, index) => {
            const imageUrl = formatImageUrl(product.image || product.imageUrl);
            const price = Number(product.price).toLocaleString("vi-VN") + "₫";

            return (
              <div 
                key={`${product.id}-${index}`} 
                className="group flex flex-col space-y-6 animate-up"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="relative aspect-[3/4] bg-gray-50 overflow-hidden border border-gray-100 shadow-sm group-hover:shadow-[0_40px_80px_rgba(0,0,0,0.15)] transition-all duration-700">
                  <Link href={`/san-pham/${product.id}`} className="block h-full">
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="absolute inset-0 w-full h-full object-contain p-4 transition-transform duration-[2000ms] group-hover:scale-110 grayscale-[0.2] group-hover:grayscale-0"
                    />
                    <div className="absolute top-6 left-6">
                       <span className="bg-black text-white text-[8px] font-black uppercase tracking-[0.4em] px-4 py-2 italic">NEW</span>
                    </div>
                    <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                  </Link>
                  
                  {/* Quick Add Button */}
                  <button className="absolute bottom-0 left-0 w-full py-5 bg-black text-white text-[9px] font-black uppercase tracking-widest translate-y-full group-hover:translate-y-0 transition-transform duration-500 flex items-center justify-center gap-3">
                     <ShoppingBag size={14} /> CHỌN SIZE
                  </button>
                </div>

                <div className="text-center space-y-3 px-4">
                  <Link href={`/san-pham/${product.id}`}>
                    <h3 className="text-[12px] font-black uppercase tracking-tight group-hover:text-red-600 transition-colors truncate italic">
                      {product.name}
                    </h3>
                  </Link>
                  <div className="flex flex-col items-center space-y-1">
                     <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">TRAPSTAR® STUDIO</p>
                     <p className="text-sm font-black italic tracking-tighter text-black">
                       {price}
                     </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
