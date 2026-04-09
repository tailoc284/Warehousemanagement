"use client";

import { useEffect, useState, useMemo, useCallback, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import ProductAll from "@/app/_components/ProductAll";
import config from "@/utils/config";
import { ChevronDown, ArrowRight, ArrowLeft, X, Filter, Check } from "lucide-react";

const ITEMS_PER_PAGE = 8;

function TatCaSanPhamContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const keyword = searchParams.get("keyword")?.toLowerCase() || "";
  const categoryParam = searchParams.get("cate") || "";

  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [colors, setColors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [openDropdown, setOpenDropdown] = useState(null);

  const [activeFilters, setActiveFilters] = useState({
    price: null,
    category: categoryParam || null,
    size: null,
    color: null,
    sort: "newest"
  });

  const dropdownRef = useRef(null);

  // Reset page khi URL thay đổi
  useEffect(() => {
    setActiveFilters(prev => ({ ...prev, category: categoryParam || null }));
    setCurrentPage(1);
  }, [categoryParam, keyword]);

  // Fetch TẤT CẢ dữ liệu một lần, phân trang client-side
  useEffect(() => {
    async function fetchAll() {
      try {
        setLoading(true);
        const [resProducts, resCategories, resSizes, resColors] = await Promise.all([
          fetch(`${config.API_BASE_URL}/Products?pageSize=1000`),
          fetch(`${config.API_BASE_URL}/Categories`),
          fetch(`${config.API_BASE_URL}/AttributeSizes`),
          fetch(`${config.API_BASE_URL}/AttributeColors`)
        ]);
        const dataProducts = await resProducts.json();
        setAllProducts(Array.isArray(dataProducts) ? dataProducts : []);
        const dataCat = await resCategories.json();
        const dataSizes = await resSizes.json();
        const dataColors = await resColors.json();
        setCategories(Array.isArray(dataCat) ? [...dataCat].sort((a, b) => a.name.localeCompare(b.name)) : []);
        setSizes(Array.isArray(dataSizes) ? dataSizes : []);
        setColors(Array.isArray(dataColors) ? dataColors : []);
      } catch (err) {
        console.error("❌ Lỗi tải dữ liệu:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchAll();

    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Client-side filter + sort
  const filteredProducts = useMemo(() => {
    let result = [...allProducts];

    if (keyword) {
      result = result.filter(p => p.name?.toLowerCase().includes(keyword.toLowerCase()));
    }
    if (activeFilters.category) {
      result = result.filter(p => {
        const catName = typeof p.category === "object" ? p.category?.name : p.category;
        return catName === activeFilters.category;
      });
    }
    if (activeFilters.price) {
      const [min, max] = activeFilters.price.split("-").map(Number);
      result = result.filter(p => {
        const price = Number(p.discountPrice || p.price);
        return max === 0 ? price >= min : price >= min && price <= max;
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

    if (activeFilters.sort === "price-asc") result.sort((a, b) => Number(a.discountPrice || a.price) - Number(b.discountPrice || b.price));
    else if (activeFilters.sort === "price-desc") result.sort((a, b) => Number(b.discountPrice || b.price) - Number(a.discountPrice || a.price));
    else result.sort((a, b) => b.id - a.id);

    return result;
  }, [allProducts, keyword, activeFilters]);

  // Pagination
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
    setActiveFilters(prev => ({ ...prev, [type]: prev[type] === value ? null : value }));
    setCurrentPage(1);
    setOpenDropdown(null);
  };

  const getPaginationPages = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages = [];
    if (currentPage <= 4) pages.push(1, 2, 3, 4, 5, "...", totalPages);
    else if (currentPage >= totalPages - 3) pages.push(1, "...", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
    else pages.push(1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages);
    return pages;
  };

  return (
    <div className="bg-white min-h-screen animate-fade-in" ref={dropdownRef}>

      {/* Hero */}
      <div className="bg-[#fcfcfc] py-24 px-6 lg:px-12 border-b border-gray-100">
        <div className="max-w-[1440px] mx-auto flex flex-col items-center text-center space-y-8">
          <div className="space-y-4">
            <span className="text-[10px] font-black uppercase tracking-[0.6em] text-red-600 italic">THE ORIGINAL STREETWEAR</span>
            <h1 className="text-6xl lg:text-9xl font-black uppercase tracking-tighter italic leading-[0.8]">SHOP ALL</h1>
          </div>
          <p className="max-w-2xl text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 leading-relaxed italic">
            TRAPSTAR ® OFFICIAL STUDIO COLLECTION • 2024
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="sticky top-[75px] z-40 bg-white/95 backdrop-blur-2xl border-b border-gray-100 px-6 lg:px-12 shadow-sm">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-12">

            {/* Price */}
            <div className="relative">
              <button onClick={() => setOpenDropdown(openDropdown === "price" ? null : "price")}
                className={`flex items-center text-[11px] font-black uppercase tracking-[0.2em] py-8 transition-colors ${openDropdown === "price" || activeFilters.price ? "text-red-600" : "text-black"}`}>
                LỌC GIÁ <ChevronDown size={14} className={`ml-2 transition-transform duration-500 ${openDropdown === "price" ? "rotate-180" : ""}`} />
              </button>
              {openDropdown === "price" && (
                <div className="absolute top-full left-0 w-72 bg-white border border-gray-100 shadow-[0_40px_80px_rgba(0,0,0,0.15)] animate-up p-2 z-[60]">
                  {[
                    { label: "Dưới 300.000₫", val: "0-300000" },
                    { label: "300.000₫ - 500.000₫", val: "300000-500000" },
                    { label: "Trên 500.000₫", val: "500000-0" },
                  ].map(p => (
                    <button key={p.val} onClick={() => toggleFilter("price", p.val)}
                      className={`flex items-center justify-between w-full text-left text-[10px] font-black uppercase tracking-widest p-4 hover:bg-gray-50 transition-all ${activeFilters.price === p.val ? "bg-black text-white" : "text-gray-500"}`}>
                      {p.label} {activeFilters.price === p.val && <Check size={14} />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Category */}
            <div className="relative">
              <button onClick={() => setOpenDropdown(openDropdown === "category" ? null : "category")}
                className={`flex items-center text-[11px] font-black uppercase tracking-[0.2em] py-8 transition-colors ${openDropdown === "category" || activeFilters.category ? "text-red-600" : "text-black"}`}>
                LOẠI <ChevronDown size={14} className={`ml-2 transition-transform duration-500 ${openDropdown === "category" ? "rotate-180" : ""}`} />
              </button>
              {openDropdown === "category" && (
                <div className="absolute top-full left-0 w-72 bg-white border border-gray-100 shadow-[0_40px_80px_rgba(0,0,0,0.15)] animate-up p-2 z-[60] max-h-[400px] overflow-y-auto">
                  {categories.map(c => (
                    <button key={c.id} onClick={() => toggleFilter("category", c.name)}
                      className={`flex items-center justify-between w-full text-left text-[10px] font-black uppercase tracking-widest p-4 hover:bg-gray-50 transition-all ${activeFilters.category === c.name ? "bg-black text-white" : "text-gray-500"}`}>
                      {c.name} {activeFilters.category === c.name && <Check size={14} />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Size */}
            <div className="relative">
              <button onClick={() => setOpenDropdown(openDropdown === "size" ? null : "size")}
                className={`flex items-center text-[11px] font-black uppercase tracking-[0.2em] py-8 transition-colors ${openDropdown === "size" || activeFilters.size ? "text-red-600" : "text-black"}`}>
                KÍCH THƯỚC <ChevronDown size={14} className={`ml-2 transition-transform duration-500 ${openDropdown === "size" ? "rotate-180" : ""}`} />
              </button>
              {openDropdown === "size" && (
                <div className="absolute top-full left-0 w-72 bg-white border border-gray-100 shadow-[0_40px_80px_rgba(0,0,0,0.15)] animate-up p-4 z-[60]">
                  <div className="grid grid-cols-4 gap-2">
                    {sizes.map(s => (
                      <button key={s.id} onClick={() => toggleFilter("size", s.name)}
                        className={`h-12 border flex items-center justify-center text-[10px] font-black transition-all ${activeFilters.size === s.name ? "bg-black text-white border-black" : "border-gray-100 text-gray-400 hover:border-black hover:text-black"}`}>
                        {s.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Color */}
            <div className="relative">
              <button onClick={() => setOpenDropdown(openDropdown === "color" ? null : "color")}
                className={`flex items-center text-[11px] font-black uppercase tracking-[0.2em] py-8 transition-colors ${openDropdown === "color" || activeFilters.color ? "text-red-600" : "text-black"}`}>
                MÀU SẮC <ChevronDown size={14} className={`ml-2 transition-transform duration-500 ${openDropdown === "color" ? "rotate-180" : ""}`} />
              </button>
              {openDropdown === "color" && (
                <div className="absolute top-full left-0 w-72 bg-white border border-gray-100 shadow-[0_40px_80px_rgba(0,0,0,0.15)] animate-up p-4 z-[60]">
                  <div className="flex flex-wrap gap-4">
                    {colors.map(c => (
                      <button key={c.id} onClick={() => toggleFilter("color", c.name)}
                        className={`w-10 h-10 rounded-full border-2 transition-all p-0.5 ${activeFilters.color === c.name ? "border-black" : "border-transparent"}`}
                        title={c.name}>
                        <div className="w-full h-full rounded-full border border-gray-100" style={{ backgroundColor: c.hexCode || c.name.toLowerCase() }}></div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sort */}
          <div className="relative min-w-[200px]">
            <button onClick={() => setOpenDropdown(openDropdown === "sort" ? null : "sort")}
              className={`flex items-center justify-between w-full text-[11px] font-black uppercase tracking-[0.2em] py-8 hover:text-red-600 transition-colors ${openDropdown === "sort" ? "text-red-600" : "text-black"}`}>
              {activeFilters.sort === "newest" ? "MỚI NHẤT" : activeFilters.sort === "price-asc" ? "GIÁ TĂNG DẦN" : "GIÁ GIẢM DẦN"}
              <ChevronDown size={14} className={`ml-4 transition-transform duration-500 ${openDropdown === "sort" ? "rotate-180" : ""}`} />
            </button>
            {openDropdown === "sort" && (
              <div className="absolute top-full right-0 w-full bg-white border border-gray-100 shadow-[0_40px_80px_rgba(0,0,0,0.15)] animate-up p-2 z-[60]">
                {[
                  { label: "MỚI NHẤT", val: "newest" },
                  { label: "GIÁ TĂNG DẦN", val: "price-asc" },
                  { label: "GIÁ GIẢM DẦN", val: "price-desc" }
                ].map(s => (
                  <button key={s.val}
                    onClick={() => { setActiveFilters(p => ({ ...p, sort: s.val })); setOpenDropdown(null); }}
                    className={`flex items-center justify-between w-full text-left p-4 text-[10px] font-black uppercase tracking-widest hover:bg-gray-50 transition-all ${activeFilters.sort === s.val ? "bg-black text-white" : "text-gray-400"}`}>
                    {s.label} {activeFilters.sort === s.val && <Check size={14} />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Active Filters */}
      {(activeFilters.category || activeFilters.price || activeFilters.size || activeFilters.color || keyword) && (
        <div className="max-w-[1440px] mx-auto pt-10 px-6 lg:px-12 flex flex-wrap items-center gap-4 animate-fade-in">
          <span className="text-[10px] font-black uppercase tracking-widest text-gray-300 italic">FILTERS APPLIED:</span>
          {keyword && (
            <span className="flex items-center bg-gray-50 border border-gray-100 px-4 py-2 text-[9px] font-black uppercase tracking-[0.2em]">
              "{keyword}" <X size={12} className="ml-3 cursor-pointer hover:text-red-600" onClick={() => router.push("/san-pham")} />
            </span>
          )}
          {activeFilters.category && (
            <span className="flex items-center bg-black text-white px-4 py-2 text-[9px] font-black uppercase tracking-[0.2em]">
              {activeFilters.category} <X size={12} className="ml-3 cursor-pointer" onClick={() => toggleFilter("category", activeFilters.category)} />
            </span>
          )}
          {activeFilters.price && (
            <span className="flex items-center bg-black text-white px-4 py-2 text-[9px] font-black uppercase tracking-[0.2em]">
              PRICE <X size={12} className="ml-3 cursor-pointer" onClick={() => toggleFilter("price", activeFilters.price)} />
            </span>
          )}
          {activeFilters.size && (
            <span className="flex items-center bg-black text-white px-4 py-2 text-[9px] font-black uppercase tracking-[0.2em]">
              SIZE: {activeFilters.size} <X size={12} className="ml-3 cursor-pointer" onClick={() => toggleFilter("size", activeFilters.size)} />
            </span>
          )}
          {activeFilters.color && (
            <span className="flex items-center bg-black text-white px-4 py-2 text-[9px] font-black uppercase tracking-[0.2em]">
              COLOR: {activeFilters.color} <X size={12} className="ml-3 cursor-pointer" onClick={() => toggleFilter("color", activeFilters.color)} />
            </span>
          )}
          <button onClick={() => { setActiveFilters({ price: null, category: null, size: null, color: null, sort: "newest" }); setCurrentPage(1); }}
            className="text-[9px] font-black uppercase tracking-[0.2em] underline underline-offset-8 ml-4 text-red-600 hover:bg-red-600 hover:text-white px-4 py-2 transition-all duration-500">
            CLEAR ALL
          </button>
        </div>
      )}

      {/* Product Grid */}
      <div className="py-20 px-6 lg:px-12 max-w-[1440px] mx-auto min-h-[600px]">

        {/* Count */}
        {!loading && (
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-12">
            {filteredProducts.length} sản phẩm
          </p>
        )}

        {loading ? (
          <ProductAll products={[]} loading={true} />
        ) : paginatedProducts.length > 0 ? (
          <>
            <ProductAll products={paginatedProducts} loading={false} />

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-40 flex justify-center items-center space-x-2">
                <button disabled={currentPage === 1} onClick={() => handlePageChange(currentPage - 1)}
                  className="w-16 h-16 flex items-center justify-center border border-gray-100 hover:border-black transition-all disabled:opacity-20">
                  <ArrowLeft size={20} />
                </button>
                {getPaginationPages().map((page, i) =>
                  page === "..." ? (
                    <span key={`d${i}`} className="w-16 h-16 flex items-center justify-center text-gray-300 text-sm font-black">···</span>
                  ) : (
                    <button key={page} onClick={() => handlePageChange(page)}
                      className={`w-16 h-16 flex items-center justify-center text-sm font-black transition-all border ${currentPage === page ? "bg-black text-white border-black shadow-2xl scale-110" : "border-gray-100 hover:border-black"}`}>
                      {page}
                    </button>
                  )
                )}
                <button disabled={currentPage === totalPages} onClick={() => handlePageChange(currentPage + 1)}
                  className="w-16 h-16 flex items-center justify-center border border-gray-100 hover:border-black transition-all disabled:opacity-20">
                  <ArrowRight size={20} />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-40 space-y-10 animate-up">
            <div className="w-32 h-32 border-4 border-dashed border-gray-100 rounded-full flex items-center justify-center text-gray-100">
              <Filter size={56} />
            </div>
            <div className="text-center space-y-2">
              <p className="text-sm font-black uppercase tracking-[0.4em] text-gray-300 italic">NO PRODUCTS FOUND</p>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">THỬ THAY ĐỔI CÁC BỘ LỌC ĐỂ TÌM KIẾM KẾT QUẢ KHÁC</p>
            </div>
            <button onClick={() => { setActiveFilters({ price: null, category: null, size: null, color: null, sort: "newest" }); setCurrentPage(1); }}
              className="btn-secondary">
              RESET FILTERS
            </button>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes up { from { transform: translateY(10px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .animate-up { animation: up 0.8s ease-out forwards; }
      `}</style>
    </div>
  );
}

export default function TatCaSanPhamPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex flex-col items-center justify-center bg-white space-y-6">
        <img src="/logo.png" className="h-12 animate-pulse" />
      </div>
    }>
      <TatCaSanPhamContent />
    </Suspense>
  );
}
