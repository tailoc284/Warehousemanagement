"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import Image from "next/image";
import config, { formatImageUrl } from "@/utils/config";
import { 
  ChevronDown, ArrowRight, ArrowLeft, Search, SlidersHorizontal, 
  X, ArrowUpDown
} from "lucide-react";
import Link from "next/link";

const ITEMS_PER_PAGE = 8;

export default function OutletPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [colors, setColors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [openDropdown, setOpenDropdown] = useState(null);
  
  const [activeFilters, setActiveFilters] = useState({
    price: "",
    category: "",
    size: "",
    color: "",
    sort: "newest"
  });

  const [keyword, setKeyword] = useState("");

  useEffect(() => {
    let isMounted = true;
    async function fetchData() {
      try {
        setLoading(true);
        const [resProducts, resCategories, resSizes, resColors] = await Promise.all([
          fetch(`${config.API_BASE_URL}/Products?pageSize=1000`),
          fetch(`${config.API_BASE_URL}/Categories`),
          fetch(`${config.API_BASE_URL}/AttributeSizes`),
          fetch(`${config.API_BASE_URL}/AttributeColors`)
        ]);
        
        const dataProducts = await resProducts.json();
        const dataCategories = await resCategories.json();
        const dataSizes = await resSizes.json();
        const dataColors = await resColors.json();

        if (isMounted) {
          // Only show products that are on sale: discountPrice exists and less than price
          const outletProducts = Array.isArray(dataProducts)
            ? dataProducts.filter(p => p.discountPrice != null && Number(p.discountPrice) > 0 && Number(p.discountPrice) < Number(p.price))
            : [];
          setProducts(outletProducts);
          setCategories(Array.isArray(dataCategories) ? [...dataCategories].sort((a, b) => a.name.localeCompare(b.name)) : []);
          setSizes(Array.isArray(dataSizes) ? dataSizes : []);
          setColors(Array.isArray(dataColors) ? dataColors : []);
        }
      } catch (err) {
        console.error("❌ Lỗi tải dữ liệu:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    fetchData();
    return () => { isMounted = false; };
  }, []);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (keyword) {
      result = result.filter(p => p.name?.toLowerCase().includes(keyword.toLowerCase()));
    }

    if (activeFilters.category) {
      result = result.filter(p => {
        const pCatName = p.category?.name || "";
        const pCatId = String(p.categoryId);
        return pCatName === activeFilters.category || pCatId === activeFilters.category;
      });
    }

    if (activeFilters.price) {
      const [min, max] = activeFilters.price.split("-").map(Number);
      result = result.filter(p => {
        const pPrice = Number(p.discountPrice || p.price);
        if (max === 0) return pPrice >= min;
        return pPrice >= min && pPrice <= max;
      });
    }

    if (activeFilters.size) {
      result = result.filter(p => 
        p.productVariants?.some(v => v.attributeSize?.name === activeFilters.size)
      );
    }

    if (activeFilters.color) {
      result = result.filter(p => 
        p.productVariants?.some(v => v.attributeColor?.name === activeFilters.color)
      );
    }

    // Sort
    if (activeFilters.sort === "price-asc") result.sort((a, b) => Number(a.discountPrice||a.price) - Number(b.discountPrice||b.price));
    else if (activeFilters.sort === "price-desc") result.sort((a, b) => Number(b.discountPrice||b.price) - Number(a.discountPrice||a.price));
    else if (activeFilters.sort === "discount") result.sort((a, b) => (1 - b.discountPrice/b.price) - (1 - a.discountPrice/a.price));
    else result.sort((a, b) => b.id - a.id);

    return result;
  }, [products, keyword, activeFilters]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handlePageChange = useCallback((page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 300, behavior: "smooth" });
  }, []);

  const toggleFilter = (type, value) => {
    setActiveFilters(prev => ({
      ...prev,
      [type]: prev[type] === value ? "" : value
    }));
    setCurrentPage(1);
    setOpenDropdown(null);
  };

  const clearFilters = () => {
    setActiveFilters({ price: "", category: "", size: "", color: "", sort: "newest" });
    setKeyword("");
    setCurrentPage(1);
  };

  const getPaginationPages = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages = [];
    if (currentPage <= 4) {
      pages.push(1,2,3,4,5,"...",totalPages);
    } else if (currentPage >= totalPages - 3) {
      pages.push(1,"...",totalPages-4,totalPages-3,totalPages-2,totalPages-1,totalPages);
    } else {
      pages.push(1,"...",currentPage-1,currentPage,currentPage+1,"...",totalPages);
    }
    return pages;
  };

  return (
    <div className="bg-white min-h-screen selection:bg-black selection:text-white">
      {/* 1. HERO BANNER */}
      <div className="relative w-full h-[300px] lg:h-[450px] bg-[#111] overflow-hidden flex items-center justify-center">
         <Image 
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600" 
            fill
            className="object-cover opacity-60" 
            alt="Outlet Banner" 
            priority
         />
         <div className="relative z-10 flex flex-col items-center gap-4">
            <span className="text-white/60 text-[10px] font-black uppercase tracking-[0.5em]">LIMITED TIME OFFERS</span>
            <h1 className="text-white text-5xl lg:text-8xl font-black uppercase tracking-[0.2em] italic">OUTLET</h1>
            <div className="bg-red-600 text-white px-6 py-1 text-[10px] font-black uppercase tracking-[0.4em]">
               UP TO 70% OFF
            </div>
         </div>
      </div>

      {/* 2. FILTER & TOOLBAR */}
      <div className="sticky top-[80px] z-40 bg-white/90 backdrop-blur-md border-b border-gray-100">
         <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
               
               {/* Filter Dropdowns */}
               <div className="flex flex-wrap items-center gap-x-10 gap-y-4">
                  
                  {/* Price Filter */}
                  <div className="relative">
                     <button onClick={() => setOpenDropdown(openDropdown === "price" ? null : "price")}
                        className={`flex items-center text-[11px] font-black uppercase tracking-[0.2em] transition-all ${activeFilters.price ? 'text-black' : 'text-gray-400 hover:text-black'}`}>
                        LỌC GIÁ <ChevronDown size={14} className={`ml-2 transition-transform ${openDropdown === "price" ? 'rotate-180' : ''}`} />
                     </button>
                     {openDropdown === "price" && (
                        <div className="absolute top-full left-0 w-64 bg-white border border-gray-100 shadow-[0_40px_80px_rgba(0,0,0,0.15)] animate-up p-2 z-[60]">
                           {[
                             { label: "Dưới 500k", value: "0-500000" },
                             { label: "500k - 1tr", value: "500000-1000000" },
                             { label: "1tr - 2tr", value: "1000000-2000000" },
                             { label: "Trên 2tr", value: "2000000-0" }
                           ].map(p => (
                             <button key={p.value} onClick={() => toggleFilter("price", p.value)}
                                className={`w-full text-left py-3 px-4 text-[10px] font-black uppercase tracking-widest transition-all ${activeFilters.price === p.value ? 'bg-black text-white' : 'hover:bg-gray-50 text-gray-400'}`}>
                                {p.label}
                             </button>
                           ))}
                        </div>
                     )}
                  </div>

                  {/* Category Filter */}
                  <div className="relative">
                     <button onClick={() => setOpenDropdown(openDropdown === "category" ? null : "category")}
                        className={`flex items-center text-[11px] font-black uppercase tracking-[0.2em] transition-all ${activeFilters.category ? 'text-black' : 'text-gray-400 hover:text-black'}`}>
                        LOẠI <ChevronDown size={14} className={`ml-2 transition-transform ${openDropdown === "category" ? 'rotate-180' : ''}`} />
                     </button>
                     {openDropdown === "category" && (
                        <div className="absolute top-full left-0 w-64 bg-white border border-gray-100 shadow-[0_40px_80px_rgba(0,0,0,0.15)] animate-up p-2 z-[60]">
                           {categories.map(cat => (
                             <button key={cat.id} onClick={() => toggleFilter("category", cat.name)}
                                className={`w-full text-left py-3 px-4 text-[10px] font-black uppercase tracking-widest transition-all ${activeFilters.category === cat.name ? 'bg-black text-white' : 'hover:bg-gray-50 text-gray-400'}`}>
                                {cat.name}
                             </button>
                           ))}
                        </div>
                     )}
                  </div>

                  {/* Size Filter */}
                  <div className="relative">
                     <button onClick={() => setOpenDropdown(openDropdown === "size" ? null : "size")}
                        className={`flex items-center text-[11px] font-black uppercase tracking-[0.2em] transition-all ${activeFilters.size ? 'text-black' : 'text-gray-400 hover:text-black'}`}>
                        KÍCH THƯỚC <ChevronDown size={14} className={`ml-2 transition-transform ${openDropdown === "size" ? 'rotate-180' : ''}`} />
                     </button>
                     {openDropdown === "size" && (
                        <div className="absolute top-full left-0 w-72 bg-white border border-gray-100 shadow-[0_40px_80px_rgba(0,0,0,0.15)] animate-up p-4 z-[60]">
                           <div className="grid grid-cols-4 gap-2">
                              {sizes.map(s => (
                                <button key={s.id} onClick={() => toggleFilter("size", s.name)}
                                  className={`h-12 border flex items-center justify-center text-[10px] font-black transition-all ${activeFilters.size === s.name ? 'bg-black text-white border-black' : 'border-gray-100 text-gray-400 hover:border-black hover:text-black'}`}>
                                  {s.name}
                                </button>
                              ))}
                           </div>
                        </div>
                     )}
                  </div>

                  {/* Search */}
                  <div className="relative flex-grow max-w-md hidden lg:block">
                     <Search className="absolute left-0 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                     <input type="text" placeholder="TÌM KIẾM OUTLET..." value={keyword}
                        onChange={(e) => { setKeyword(e.target.value); setCurrentPage(1); }}
                        className="w-full pl-8 pr-4 py-1 text-[10px] font-bold uppercase tracking-widest border-b border-transparent focus:border-black outline-none transition-all placeholder:text-gray-300"
                     />
                  </div>
               </div>

               {/* Sort */}
               <div className="flex items-center gap-8">
                  <div className="relative">
                     <button onClick={() => setOpenDropdown(openDropdown === "sort" ? null : "sort")}
                        className="flex items-center text-[11px] font-black uppercase tracking-[0.2em] hover:text-gray-400 transition">
                        THỨ TỰ <ArrowUpDown size={14} className="ml-2" />
                     </button>
                     {openDropdown === "sort" && (
                        <div className="absolute top-full right-0 w-56 bg-white border border-gray-100 shadow-[0_40px_80px_rgba(0,0,0,0.15)] animate-up p-2 z-[60]">
                           {[
                             { label: "Mới nhất", value: "newest" },
                             { label: "Giảm giá nhiều nhất", value: "discount" },
                             { label: "Giá tăng dần", value: "price-asc" },
                             { label: "Giá giảm dần", value: "price-desc" }
                           ].map(s => (
                             <button key={s.value} onClick={() => toggleFilter("sort", s.value)}
                                className={`w-full text-left py-3 px-4 text-[10px] font-black uppercase tracking-widest transition-all ${activeFilters.sort === s.value ? 'bg-black text-white' : 'hover:bg-gray-50 text-gray-400'}`}>
                                {s.label}
                             </button>
                           ))}
                        </div>
                     )}
                  </div>
               </div>
            </div>

            {/* Active Tags */}
            {(activeFilters.price || activeFilters.category || activeFilters.size || activeFilters.color || keyword) && (
               <div className="mt-8 flex flex-wrap items-center gap-3 animate-fade-in border-t border-gray-50 pt-6">
                  <span className="text-[9px] font-black uppercase tracking-widest text-gray-400 mr-2">Đang lọc:</span>
                  {Object.entries(activeFilters).map(([key, value]) => (
                    value && key !== 'sort' && (
                      <button key={key} onClick={() => toggleFilter(key, value)}
                        className="flex items-center bg-gray-50 hover:bg-black hover:text-white px-3 py-1.5 text-[9px] font-black uppercase tracking-widest transition-all">
                        {value} <X size={12} className="ml-2" />
                      </button>
                    )
                  ))}
                  {keyword && (
                     <button onClick={() => setKeyword("")}
                       className="flex items-center bg-gray-50 hover:bg-black hover:text-white px-3 py-1.5 text-[9px] font-black uppercase tracking-widest transition-all">
                       "{keyword}" <X size={12} className="ml-2" />
                     </button>
                  )}
                  <button onClick={clearFilters} className="text-[9px] font-black uppercase tracking-widest underline underline-offset-4 hover:text-red-600 transition">Xóa tất cả</button>
               </div>
            )}
         </div>
      </div>

      {/* 3. PRODUCT GRID */}
      <div className="py-20 px-6 lg:px-12 max-w-[1440px] mx-auto min-h-[600px]">
        {/* Count */}
        {!loading && (
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-12">
            {filteredProducts.length} sản phẩm sale
          </p>
        )}

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className="animate-pulse space-y-4">
                <div className="aspect-square bg-gray-100"></div>
                <div className="h-4 bg-gray-100 w-2/3 mx-auto"></div>
                <div className="h-4 bg-gray-100 w-1/3 mx-auto"></div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-40 space-y-6">
             <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center">
                <Search size={32} className="text-gray-200" />
             </div>
             <div className="text-center">
                <p className="text-sm font-black uppercase tracking-widest">Không có sản phẩm sale</p>
                <button onClick={clearFilters} className="text-xs text-gray-400 underline mt-2 hover:text-black">Xóa bộ lọc</button>
             </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-x-8 gap-y-20">
              {paginatedProducts.map((product, idx) => {
                const discountPct = Math.round((1 - Number(product.discountPrice) / Number(product.price)) * 100);
                return (
                  <Link 
                    href={`/san-pham/${product.id}`} 
                    key={product.id} 
                    className="group flex flex-col space-y-6 animate-up"
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    <div className="relative aspect-[4/5] bg-[#f5f5f5] overflow-hidden border border-gray-100">
                      <Image
                        src={formatImageUrl(product.image)}
                        alt={product.name}
                        fill
                        sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
                        className="object-contain transition-transform duration-1000 group-hover:scale-110 p-4"
                        priority={idx < 4}
                      />
                      
                      {/* Discount Badge */}
                      <div className="absolute top-0 left-0 bg-red-600 text-white text-[9px] font-black uppercase tracking-[0.2em] px-4 py-1.5 shadow-xl">
                        -{discountPct}% OFF
                      </div>

                      {/* Hover */}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-all duration-500 flex items-center justify-center">
                         <div className="bg-white text-black px-6 py-3 text-[10px] font-black uppercase tracking-[0.3em] translate-y-10 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                            XEM CHI TIẾT
                         </div>
                      </div>
                    </div>

                    <div className="text-center space-y-2">
                       <div className="space-y-1">
                          <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest">{product.category?.name || "OUTLET"}</p>
                          <h3 className="text-[13px] font-black uppercase tracking-tight group-hover:underline truncate px-4">{product.name}</h3>
                       </div>
                       <div className="flex items-center justify-center space-x-3">
                          <p className="text-xs text-gray-300 line-through">{Number(product.price).toLocaleString("vi-VN")}₫</p>
                          <p className="text-sm font-black italic tracking-tighter text-red-600">{Number(product.discountPrice).toLocaleString("vi-VN")}₫</p>
                       </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-32 flex items-center justify-center space-x-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                  className="w-12 h-12 flex items-center justify-center border border-gray-200 hover:border-black transition-all disabled:opacity-30"
                >
                  <ArrowLeft size={16} />
                </button>
                {getPaginationPages().map((page, i) => (
                  page === "..." ? (
                    <span key={`dots-${i}`} className="w-12 h-12 flex items-center justify-center text-gray-300 text-[11px] font-black">···</span>
                  ) : (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`w-12 h-12 flex items-center justify-center text-[11px] font-black transition-all border ${currentPage === page ? 'bg-black text-white border-black shadow-xl' : 'border-gray-200 hover:border-black'}`}
                    >
                      {page}
                    </button>
                  )
                ))}
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                  className="w-12 h-12 flex items-center justify-center border border-gray-200 hover:border-black transition-all disabled:opacity-30"
                >
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer Info */}
      <div className="bg-black py-20 px-6 lg:px-12 text-center">
         <div className="max-w-2xl mx-auto space-y-8">
            <h2 className="text-white text-3xl font-black italic uppercase tracking-tighter">TRAPSTAR ® OUTLET</h2>
            <p className="text-gray-400 text-xs leading-relaxed uppercase tracking-widest font-medium">
               Chương trình ưu đãi lớn nhất trong năm. Tất cả sản phẩm Outlet đều được kiểm tra kỹ lưỡng trước khi giao đến tay khách hàng. 
               Số lượng có hạn, hãy nhanh tay sở hữu những item yêu thích với mức giá tốt nhất.
            </p>
            <div className="flex items-center justify-center space-x-10 pt-4">
               {["Hỗ trợ 24/7", "Đổi trả dễ dàng", "Thanh toán an toàn"].map(item => (
                 <div key={item} className="text-[9px] font-black text-white uppercase tracking-[0.2em]">{item}</div>
               ))}
            </div>
         </div>
      </div>

      <style jsx>{`
        @keyframes up {
          from { transform: translateY(10px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-up { animation: up 0.8s ease-out forwards; }
      `}</style>
    </div>
  );
}
