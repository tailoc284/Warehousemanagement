"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import config from "@/utils/config";
import ProductAll from "@/app/_components/ProductAll";
import { Search, Filter, X, ArrowRight } from "lucide-react";
import Link from "next/link";

function SearchPageContent() {
  const params = useSearchParams();
  const router = useRouter();
  const keyword = params.get("keyword") || "";
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (keyword) {
      setLoading(true);
      fetch(`${config.API_BASE_URL}/Products`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            const filtered = data.filter(p => 
              p.name.toLowerCase().includes(keyword.toLowerCase()) ||
              p.sku?.toLowerCase().includes(keyword.toLowerCase())
            );
            setProducts(filtered);
          }
        })
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [keyword]);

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
        <div className="mb-20 text-center lg:text-left space-y-6">
           <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="space-y-4">
                 <span className="text-[10px] font-black uppercase tracking-[0.4em] text-red-600">Search Results</span>
                 <h1 className="text-5xl lg:text-7xl font-black uppercase tracking-tighter italic leading-none">
                    KẾT QUẢ CHO: "{keyword}"
                 </h1>
              </div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">
                 TÌM THẤY {products.length} SẢN PHẨM PHÙ HỢP
              </p>
           </div>
        </div>

        {products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-40 space-y-10 border-t border-gray-100 animate-up">
            <div className="w-32 h-32 border-4 border-dashed border-gray-100 rounded-full flex items-center justify-center text-gray-200">
               <Search size={56} strokeWidth={1} />
            </div>
            <p className="text-sm font-black uppercase tracking-[0.4em] text-gray-300 italic">Rất tiếc, không tìm thấy sản phẩm nào</p>
            <Link href="/san-pham" className="btn-primary">KHÁM PHÁ TOÀN BỘ CỬA HÀNG</Link>
          </div>
        ) : (
          <div className="animate-up">
            <ProductAll products={products} />
            <div className="mt-32 pt-12 border-t border-gray-100 text-center">
               <Link href="/san-pham" className="flex items-center justify-center text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black transition group">
                  XEM TẤT CẢ SẢN PHẨM <ArrowRight size={16} className="ml-2 group-hover:translate-x-2 transition-transform" />
               </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex flex-col items-center justify-center bg-white space-y-6">
         <img src="/logo.png" className="h-12 animate-pulse" />
      </div>
    }>
      <SearchPageContent />
    </Suspense>
  );
}
