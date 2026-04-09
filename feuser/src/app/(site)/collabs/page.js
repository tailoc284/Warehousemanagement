"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import Image from "next/image";
import config, { formatImageUrl } from "@/utils/config";
import { 
  ChevronDown, ArrowRight, ArrowLeft, Search, X, ArrowUpDown, Sparkles
} from "lucide-react";
import Link from "next/link";

const ITEMS_PER_PAGE = 8;

export default function CollabsPage() {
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
          // Only show products marked as Featured
          const collabProducts = Array.isArray(dataProducts) ? dataProducts.filter(p => p.isFeatured === true) : [];
          setProducts(collabProducts);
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
    <div className="bg-white min-h-screen selection:bg-black selection:text-white font-sans">
      {/* 1. COLLAB HERO */}
      <div className="relative w-full h-[350px] lg:h-[600px] bg-[#000] overflow-hidden flex items-center justify-center">
         <Image 
            src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=1600" 
            fill
            className="object-cover opacity-70 grayscale-[0.3]" 
            alt="Collab Banner" 
            priority
         />
         
         <div className="relative z-10 text-center space-y-6">
            <div className="flex items-center justify-center space-x-4">
               <div className="h-px w-12 bg-white/30"></div>
               <span className="text-white text-[10px] font-black uppercase tracking-[0.5em]">LIMITED EDITION</span>
               <div className="h-px w-12 bg-white/30"></div>
            </div>
            <h1 className="text-white text-6xl lg:text-9xl font-black uppercase tracking-tighter italic flex items-center justify-center gap-4">
               COLLAB<span className="text-yellow-400">'</span>S
            </h1>
            <p className="text-gray-300 text-xs font-black uppercase tracking-[0.3em] max-w-lg mx-auto leading-relaxed px-6">
               Khám phá những bộ sưu tập đặc biệt kết hợp giữa Trapstar và các nghệ sĩ hàng đầu.
            </p>
         </div>

         <div className="absolute top-10 left-10 opacity-20"><Sparkles className="text-white" size={40} /></div>
         <div className="absolute bottom-10 right-10 opacity-20"><Sparkles className="text-white" size={40} /></div>
      </div>

      {/* 2. FILTER BAR */}
      <div className="sticky top-[80px] z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm">
         <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
               
               <div className="flex flex-wrap items-center gap-x-12 gap-y-4">
                  {/* Price */}
                  <div className="relative">
                     <button onClick={() => setOpenDropdown(openDropdown === "price" ? null : "price")}
                        className={`filter-btn ${activeFilters.price ? 'text-black' : 'text-gray-400'}`}>
                        LỌC GIÁ <ChevronDown size={14} className={`ml-2 transition-transform ${openDropdown === "price" ? 'rotate-180' : ''}`} />
                     </button>
                     {openDropdown === "price" && (
                        <div className="dropdown-menu">
                           {[
                             { label: "Dưới 500k", value: "0-500000" },
                             { label: "500k - 1tr", value: "500000-1000000" },
                             { label: "1tr - 2tr", value: "1000000-2000000" },
                             { label: "Trên 2tr", value: "2000000-0" }
                           ].map(p => (
                             <button key={p.value} onClick={() => toggleFilter("price", p.value)}
                                className={`dropdown-item ${activeFilters.price === p.value ? 'bg-black text-white' : ''}`}>
                                {p.label}
                             </button>
                           ))}
                        </div>
                     )}
                  </div>

                  {/* Category */}
                  <div className="relative">
                     <button onClick={() => setOpenDropdown(openDropdown === "category" ? null : "category")}
                        className={`filter-btn ${activeFilters.category ? 'text-black' : 'text-gray-400'}`}>
                        LOẠI <ChevronDown size={14} className={`ml-2 transition-transform ${openDropdown === "category" ? 'rotate-180' : ''}`} />
                     </button>
                     {openDropdown === "category" && (
                        <div className="dropdown-menu">
                           {categories.map(cat => (
                             <button key={cat.id} onClick={() => toggleFilter("category", cat.name)}
                                className={`dropdown-item ${activeFilters.category === cat.name ? 'bg-black text-white' : ''}`}>
                                {cat.name}
                             </button>
                           ))}
                        </div>
                     )}
                  </div>

                  {/* Size */}
                  <div className="relative">
                     <button onClick={() => setOpenDropdown(openDropdown === "size" ? null : "size")}
                        className={`filter-btn ${activeFilters.size ? 'text-black' : 'text-gray-400'}`}>
                        KÍCH THƯỚC <ChevronDown size={14} className={`ml-2 transition-transform ${openDropdown === "size" ? 'rotate-180' : ''}`} />
                     </button>
                     {openDropdown === "size" && (
                        <div className="dropdown-menu !w-72 p-4">
                           <div className="grid grid-cols-4 gap-2">
                              {sizes.map(s => (
                                <button key={s.id} onClick={() => toggleFilter("size", s.name)}
                                  className={`h-10 border flex items-center justify-center text-[10px] font-black transition-all ${activeFilters.size === s.name ? 'bg-black text-white border-black' : 'border-gray-100 text-gray-400 hover:border-black hover:text-black'}`}>
                                  {s.name}
                                </button>
                              ))}
                           </div>
                        </div>
                     )}
                  </div>

                  {/* Search (Desktop) */}
                  <div className="relative flex-grow max-w-xs hidden xl:block">
                     <Search className="absolute left-0 top-1/2 -translate-y-1/2 text-gray-300" size={14} />
                     <input type="text" placeholder="TÌM COLLAB..." value={keyword}
                        onChange={(e) => { setKeyword(e.target.value); setCurrentPage(1); }}
                        className="w-full pl-6 pr-4 py-1 text-[10px] font-black uppercase tracking-widest border-b border-gray-100 focus:border-black outline-none transition-all placeholder:text-gray-200"
                     />
                  </div>
               </div>

               <div className="flex items-center gap-6">
                  <div className="relative">
                     <button onClick={() => setOpenDropdown(openDropdown === "sort" ? null : "sort")} className="filter-btn">
                        THỨ TỰ <ArrowUpDown size={14} className="ml-2" />
                     </button>
                     {openDropdown === "sort" && (
                        <div className="dropdown-menu right-0">
                           {[
                             { label: "Mới nhất", value: "newest" },
                             { label: "Giá tăng dần", value: "price-asc" },
                             { label: "Giá giảm dần", value: "price-desc" }
                           ].map(s => (
                             <button key={s.value} onClick={() => toggleFilter("sort", s.value)}
                                className={`dropdown-item ${activeFilters.sort === s.value ? 'bg-black text-white' : ''}`}>
                                {s.label}
                             </button>
                           ))}
                        </div>
                     )}
                  </div>
               </div>
            </div>

            {/* Filter Tags */}
            {(activeFilters.price || activeFilters.category || activeFilters.size || keyword) && (
               <div className="mt-6 flex flex-wrap items-center gap-2 animate-fade-in">
                  {Object.entries(activeFilters).map(([key, value]) => (
                    value && key !== 'sort' && (
                      <button key={key} onClick={() => toggleFilter(key, value)} className="active-filter-tag">
                        {value} <X size={10} className="ml-1.5" />
                      </button>
                    )
                  ))}
                  {keyword && (
                     <button onClick={() => setKeyword("")} className="active-filter-tag">
                       "{keyword}" <X size={10} className="ml-1.5" />
                     </button>
                  )}
                  <button onClick={clearFilters} className="text-[9px] font-black uppercase tracking-widest text-red-600 hover:underline ml-2">Clear all</button>
               </div>
            )}
         </div>
      </div>

      {/* 3. PRODUCT GRID */}
      <div className="py-20 px-6 lg:px-12 max-w-[1440px] mx-auto min-h-[600px]">
        {/* Count */}
        {!loading && (
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-12">
            {filteredProducts.length} collab items
          </p>
        )}

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className="animate-pulse space-y-6">
                <div className="aspect-square bg-gray-50"></div>
                <div className="h-4 bg-gray-50 w-3/4 mx-auto"></div>
                <div className="h-4 bg-gray-50 w-1/2 mx-auto"></div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-40 text-center space-y-4">
             <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                <Search size={24} className="text-gray-200" />
             </div>
             <h3 className="text-sm font-black uppercase tracking-widest">Không có sản phẩm collab</h3>
             <p className="text-xs text-gray-400 uppercase tracking-widest">Hãy thử thay đổi bộ lọc của bạn</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-10 gap-y-24">
              {paginatedProducts.map((product, idx) => (
                <Link 
                  href={`/san-pham/${product.id}`} 
                  key={product.id} 
                  className="group flex flex-col space-y-6 animate-up"
                  style={{ animationDelay: `${idx * 40}ms` }}
                >
                  <div className="relative w-full bg-[#f5f5f5] overflow-hidden border border-gray-100" style={{height: '280px'}}>
                    <Image
                      src={formatImageUrl(product.image)}
                      alt={product.name}
                      fill
                      sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
                      className="object-contain transition-transform duration-[1.5s] group-hover:scale-110 p-4"
                      priority={idx < 4}
                    />
                    
                    {/* Collab Badge */}
                    <div className="absolute top-0 left-0 bg-black text-white text-[8px] font-black uppercase tracking-[0.3em] px-4 py-2">
                      COLLAB EDITION
                    </div>

                    {/* Sale badge if applicable */}
                    {product.discountPrice != null && Number(product.discountPrice) > 0 && Number(product.discountPrice) < Number(product.price) && (
                      <div className="absolute top-0 right-0 bg-red-600 text-white text-[8px] font-black uppercase tracking-[0.3em] px-3 py-2">
                        -{Math.round((1 - Number(product.discountPrice)/Number(product.price))*100)}%
                      </div>
                    )}

                    {/* Hover */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-700 flex items-center justify-center">
                       <div className="bg-white text-black px-8 py-4 text-[9px] font-black uppercase tracking-[0.4em] translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-700 shadow-2xl">
                          DISCOVER NOW
                       </div>
                    </div>
                  </div>

                  <div className="text-center space-y-3 px-2">
                     <div className="space-y-1.5">
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">{product.category?.name || "LIMITED"}</p>
                        <h3 className="text-[13px] font-black uppercase tracking-tight group-hover:text-gray-500 transition-colors truncate">{product.name}</h3>
                     </div>
                     <div className="pt-2 border-t border-gray-50 w-12 mx-auto transition-all group-hover:w-full"></div>
                     {product.discountPrice != null && Number(product.discountPrice) > 0 && Number(product.discountPrice) < Number(product.price) ? (
                       <div className="flex items-center justify-center gap-2">
                         <p className="text-xs text-gray-300 line-through">{Number(product.price).toLocaleString("vi-VN")}₫</p>
                         <p className="text-sm font-black italic tracking-tighter text-red-600">{Number(product.discountPrice).toLocaleString("vi-VN")}₫</p>
                       </div>
                     ) : (
                       <p className="text-sm font-black italic tracking-tighter text-black">{Number(product.price).toLocaleString("vi-VN")}₫</p>
                     )}
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-40 flex items-center justify-center space-x-2">
                <button disabled={currentPage === 1} onClick={() => handlePageChange(currentPage - 1)}
                  className="w-12 h-12 flex items-center justify-center border border-gray-200 hover:border-black transition-all disabled:opacity-30">
                  <ArrowLeft size={16} />
                </button>
                {getPaginationPages().map((page, i) => (
                  page === "..." ? (
                    <span key={`dots-${i}`} className="w-12 h-12 flex items-center justify-center text-gray-300 text-[11px] font-black">···</span>
                  ) : (
                    <button key={page} onClick={() => handlePageChange(page)}
                      className={`w-12 h-12 flex items-center justify-center text-[11px] font-black transition-all border ${currentPage === page ? 'bg-black text-white border-black shadow-xl' : 'border-gray-200 hover:border-black'}`}>
                      {page}
                    </button>
                  )
                ))}
                <button disabled={currentPage === totalPages} onClick={() => handlePageChange(currentPage + 1)}
                  className="w-12 h-12 flex items-center justify-center border border-gray-200 hover:border-black transition-all disabled:opacity-30">
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <style jsx>{`
        .filter-btn {
          display: flex; align-items: center; font-size: 11px; font-weight: 900;
          text-transform: uppercase; letter-spacing: 0.2em; transition: all 0.3s ease;
        }
        .filter-btn:hover { color: black; }
        .dropdown-menu {
          position: absolute; top: 100%; left: 0; width: 240px; background: white;
          border: 1px solid #f3f4f6; box-shadow: 0 40px 80px rgba(0,0,0,0.1);
          padding: 8px; z-index: 60; animation: up 0.4s ease-out;
        }
        .dropdown-item {
          width: 100%; text-align: left; padding: 12px 16px; font-size: 10px;
          font-weight: 900; text-transform: uppercase; letter-spacing: 0.1em; color: #9ca3af; transition: all 0.2s;
        }
        .dropdown-item:hover { background: #f9fafb; color: black; }
        .active-filter-tag {
          display: flex; align-items: center; background: #f9fafb;
          padding: 6px 12px; font-size: 9px; font-weight: 900; text-transform: uppercase;
          letter-spacing: 0.1em; border-radius: 2px; transition: all 0.3s;
        }
        .active-filter-tag:hover { background: black; color: white; }
        @keyframes up {
          from { transform: translateY(10px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-up { animation: up 0.8s ease-out forwards; }
      `}</style>
    </div>
  );
}
