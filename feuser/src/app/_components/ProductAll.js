"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { formatImageUrl } from "@/utils/config";
import { Plus } from "lucide-react";

export default function ProductAll({ products = [], loading = false }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-20">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="flex flex-col space-y-6 animate-pulse">
            <div className="aspect-[4/5] bg-gray-100 rounded-lg"></div>
            <div className="space-y-3 px-4">
              <div className="h-2 bg-gray-100 rounded w-1/2 mx-auto"></div>
              <div className="h-3 bg-gray-100 rounded w-3/4 mx-auto"></div>
              <div className="h-4 bg-gray-100 rounded w-1/3 mx-auto"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (!products || products.length === 0) return null;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-20">
      {products.map((p, index) => {
        const imageSrc = formatImageUrl(p.image || p.imageUrl);
        const categoryName = typeof p.category === 'object' ? p.category?.name : (p.category || "COLLECTION");
        const hasDiscount = p.discountPrice != null && Number(p.discountPrice) > 0 && Number(p.discountPrice) < Number(p.price);
        const displayPrice = hasDiscount ? Number(p.discountPrice) : Number(p.price);
        const originalPrice = Number(p.price);
        const discountPct = hasDiscount ? Math.round((1 - Number(p.discountPrice) / Number(p.price)) * 100) : 0;

        return (
          <div key={p.id} className="group flex flex-col space-y-6 animate-up" style={{ animationDelay: `${index * 50}ms` }}>
            <div className="relative aspect-[4/5] bg-[#f5f5f5] overflow-hidden border border-gray-100 shadow-sm group-hover:shadow-2xl transition-all duration-700">
              <Link href={`/san-pham/${p.id}`}>
                <Image
                  src={imageSrc}
                  alt={p.name || p.productName}
                  fill
                  sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
                  className="object-contain transition-transform duration-[1500ms] group-hover:scale-105 p-4"
                  priority={index < 4}
                />    
                
                {/* Labels */}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                   {p.isNewArrival && (
                      <span className="bg-black text-white text-[8px] font-black uppercase tracking-widest px-3 py-1.5 italic">NEW</span>
                   )}
                   {hasDiscount && (
                      <span className="bg-red-600 text-white text-[8px] font-black uppercase tracking-widest px-3 py-1.5 italic">-{discountPct}%</span>
                   )}
                </div>

                {/* Quick Action */}
                <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-500 bg-white/10 backdrop-blur-md">
                   <div className="bg-black text-white py-3 text-[9px] font-black uppercase tracking-[0.2em] text-center flex items-center justify-center space-x-2">
                      <Plus size={14} /> <span>XEM CHI TIẾT</span>
                   </div>
                </div>
                
                <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              </Link>
            </div>

            <div className="text-center space-y-2 px-2">
              <span className="text-[9px] font-black uppercase tracking-[0.3em] text-gray-400 block italic">{categoryName}</span>
              <Link href={`/san-pham/${p.id}`}>
                <h3 className="text-[12px] font-black uppercase tracking-widest group-hover:text-red-600 transition-colors truncate px-2">
                  {p.name || p.productName}
                </h3>
              </Link>
              <div className="flex items-center justify-center space-x-3">
                {hasDiscount ? (
                  <>
                    <p className="text-[11px] font-bold text-gray-300 line-through tracking-tighter">
                      {originalPrice.toLocaleString("vi-VN")}₫
                    </p>
                    <p className="text-sm font-black italic tracking-tighter text-red-600">
                      {displayPrice.toLocaleString("vi-VN")}₫
                    </p>
                  </>
                ) : (
                  <p className="text-sm font-black italic tracking-tighter text-black">
                    {displayPrice.toLocaleString("vi-VN")}₫
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
