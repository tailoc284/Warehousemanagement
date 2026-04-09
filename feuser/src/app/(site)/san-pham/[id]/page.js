"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import config, { formatImageUrl } from "@/utils/config";
import { 
  ChevronRight, Plus, Minus, ShieldCheck, Truck, 
  RefreshCcw, X, CheckCircle2, Star, Share2, Heart,
  Ruler, Info, Flame
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Flash sale info from query params
  const isFlashSale = searchParams.get("flashsale") === "1";
  const flashDiscount = parseInt(searchParams.get("discount") || "0");
  const flashSalePrice = parseInt(searchParams.get("salePrice") || "0");
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [activeImage, setActiveImage] = useState("");

  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewFile, setReviewFile] = useState(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      try {
        const [resProduct, resRelated] = await Promise.all([
          fetch(`${config.API_BASE_URL}/Products/${id}`),
          fetch(`${config.API_BASE_URL}/Products/${id}/related`)
        ]);
        
        const data = await resProduct.json();
        setProduct(data);
        setActiveImage(data.image);

        if (data && data.id) {
          const viewed = JSON.parse(localStorage.getItem("recentlyViewed") || "[]");
          const filtered = viewed.filter(p => p.id !== data.id);
          filtered.unshift({
            id: data.id,
            name: data.name,
            price: data.price,
            image: data.image
          });
          localStorage.setItem("recentlyViewed", JSON.stringify(filtered.slice(0, 5)));
        }

        // Pre-select first size/color if available
        if (data.productVariants?.length > 0) {
           const first = data.productVariants[0];
           if (first.attributeSize) setSelectedSize(first.attributeSize.name);
           if (first.attributeColor) setSelectedColor(first.attributeColor.name);
        } else {
           const keywords = (data.category?.name || data.name || "").toLowerCase();
           const isShoes = keywords.includes("shoe") || keywords.includes("giày");
           const isPant = keywords.includes("pant") || keywords.includes("quần") || keywords.includes("jeans") || keywords.includes("short");
           if (isShoes) setSelectedSize("38");
           else if (isPant) setSelectedSize("29");
           else setSelectedSize("S");
        }

        if (resRelated.ok) {
           const relatedData = await resRelated.json();
           setRelated(relatedData);
        }

        try {
          const resReviews = await fetch(`${config.API_BASE_URL}/Reviews/product/${id}`);
          if (resReviews.ok) {
            setReviews(await resReviews.json());
          }
        } catch (e) {
          console.error("Lỗi fetch reviews:", e);
        }
      } catch (err) {
        console.error("❌ Lỗi fetch:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const viewed = JSON.parse(localStorage.getItem("recentlyViewed") || "[]");
      // Filter out the current product from recently viewed list
      if (product) {
        setRecentlyViewed(viewed.filter(p => p.id !== product.id));
      } else {
        setRecentlyViewed(viewed);
      }
    }
  }, [product]);

  // Helper: strip base64 from image strings to avoid localStorage quota issues
  const cleanImage = (img) => {
    if (!img) return "";
    if (img.startsWith("data:")) return ""; // base64 – discard, use product.image URL instead
    return img;
  };

  const addToCart = (goToCart = false) => {
    if (!product) return;
    
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    // Find correct variantId
    let variantId = null;
    if (product.productVariants?.length > 0) {
        const variant = product.productVariants.find(v => 
            v.attributeSize?.name === selectedSize && 
            (!selectedColor || v.attributeColor?.name === selectedColor)
        );
        variantId = variant?.id || product.productVariants[0].id;
    }

    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const index = cart.findIndex((item) => item.id === product.id && item.size === selectedSize && item.color === selectedColor);

    // Use cleaned image – never store base64 in cart
    const safeImage = cleanImage(activeImage) || cleanImage(product.image) || "";

    const productData = {
      id: product.id,
      variantId: variantId,
      name: product.name,
      price: isFlashSale && flashSalePrice > 0 ? flashSalePrice : product.price,
      image: safeImage,
      quantity,
      size: selectedSize,
      color: selectedColor
    };

    if (index !== -1) cart[index].quantity += quantity;
    else cart.push(productData);

    try {
      localStorage.setItem("cart", JSON.stringify(cart));
    } catch (e) {
      // If still over quota, clean all base64 from existing cart items and retry
      const cleanedCart = cart.map(item => ({ ...item, image: cleanImage(item.image) }));
      try {
        localStorage.setItem("cart", JSON.stringify(cleanedCart));
      } catch (e2) {
        alert("Giỏ hàng đã đầy. Vui lòng xóa bớt sản phẩm trong giỏ.");
        return;
      }
    }
    window.dispatchEvent(new Event("cart-updated"));
    
    if (goToCart) {
      router.push("/thanh-toan");
    } else {
      setShowModal(true);
    }
  };

  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [activeSizeTab, setActiveSizeTab] = useState("tshirt");

  // Size guide tabs config
  const sizeGuideCategories = [
    { key: "tshirt", label: "ÁO T-SHIRT", image: "/images/sizes/tshirt.png" },
    { key: "sweater", label: "ÁO SWEATER", image: "/images/sizes/sweater.png" },
    { key: "hoodie", label: "ÁO HOODIE", image: "/images/sizes/hoodie.png" },
    { key: "pant", label: "QUẦN", image: "/images/sizes/pant.png" },
    { key: "shoes", label: "GIÀY", image: null }
  ];

  // Auto-detect which size tab to show based on product category
  const getDefaultSizeTab = () => {
    if (!product) return "tshirt";
    const keywords = (product.category?.name || product.name || "").toLowerCase();
    if (keywords.includes("shoe") || keywords.includes("giày")) return "shoes";
    if (keywords.includes("pant") || keywords.includes("quần") || keywords.includes("jeans") || keywords.includes("short")) return "pant";
    if (keywords.includes("hoodie") || keywords.includes("áo khoác")) return "hoodie";
    if (keywords.includes("sweater") || keywords.includes("áo ấm") || keywords.includes("raglan") || keywords.includes("long sleeve")) return "sweater";
    return "tshirt";
  };

  const openSizeGuide = () => {
    setActiveSizeTab(getDefaultSizeTab());
    setShowSizeGuide(true);
  };

  const submitReview = async () => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user) {
      alert("Vui lòng đăng nhập để đánh giá.");
      return;
    }
    if (!comment) {
      alert("Vui lòng nhập nội dung đánh giá.");
      return;
    }

    setReviewLoading(true);
    let imageUrl = null;
    try {
      if (reviewFile) {
        const formData = new FormData();
        formData.append("file", reviewFile);
        const uploadRes = await fetch(`${config.API_BASE_URL}/FileUpload`, {
          method: "POST",
          body: formData,
        });
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          imageUrl = uploadData.url;
        }
      }

      const res = await fetch(`${config.API_BASE_URL}/Reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({
          userId: user.id,
          productId: parseInt(id),
          rating: rating,
          comment: comment,
          imageUrl: imageUrl,
          isApproved: true
        })
      });

      if (res.ok) {
        alert("Đánh giá của bạn đã được gửi thành công!");
        setComment("");
        setReviewFile(null);
        setRating(5);
        // Refresh reviews
        const resReviews = await fetch(`${config.API_BASE_URL}/Reviews/product/${id}`);
        if (resReviews.ok) setReviews(await resReviews.json());
      } else {
        const errData = await res.json();
        alert(errData.message || "Không thể gửi đánh giá. Bạn cần mua sản phẩm này trước.");
      }
    } catch (e) {
      console.error(e);
      alert("Có lỗi xảy ra khi gửi đánh giá.");
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) return (
      <div className="bg-white min-h-screen py-12 lg:py-24 px-6 lg:px-12 animate-pulse">
        <div className="max-w-[1440px] mx-auto">
          {/* Breadcrumbs Skeleton */}
          <div className="w-1/3 h-4 bg-gray-100 rounded mb-12"></div>
          
          <div className="flex flex-col lg:flex-row gap-16 lg:gap-24">
            {/* Image Skeleton */}
            <div className="lg:w-3/5 space-y-6">
              <div className="aspect-[3/4] bg-gray-100 rounded-lg"></div>
              <div className="grid grid-cols-5 gap-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="aspect-[3/4] bg-gray-100 rounded-md"></div>
                ))}
              </div>
            </div>

            {/* Info Skeleton */}
            <div className="lg:w-2/5 space-y-12">
              <div className="space-y-6">
                <div className="w-1/4 h-3 bg-gray-100 rounded"></div>
                <div className="w-3/4 h-12 bg-gray-100 rounded"></div>
                <div className="w-1/2 h-10 bg-gray-100 rounded mt-8"></div>
              </div>
              <div className="space-y-4 pt-10">
                <div className="w-1/3 h-4 bg-gray-100 rounded mb-4"></div>
                <div className="flex gap-4">
                  <div className="w-16 h-12 bg-gray-100 rounded"></div>
                  <div className="w-16 h-12 bg-gray-100 rounded"></div>
                  <div className="w-16 h-12 bg-gray-100 rounded"></div>
                </div>
              </div>
              <div className="space-y-4 pt-10">
                <div className="w-1/3 h-4 bg-gray-100 rounded mb-4"></div>
                <div className="grid grid-cols-4 gap-3">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-16 bg-gray-100 rounded"></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
  );

  if (!product) return (
      <div className="flex flex-col items-center justify-center h-screen bg-white space-y-6">
        <h2 className="text-4xl font-black italic tracking-tighter uppercase opacity-20">NOT FOUND</h2>
        <Link href="/san-pham" className="btn-primary">TIẾP TỤC MUA SẮM</Link>
      </div>
  );

  // Group variants for unique sizes and colors
  const catName = (product?.category?.name || product?.name || "").toLowerCase();
  const isShoes = catName.includes("shoe") || catName.includes("giày");
  const isPant = catName.includes("pant") || catName.includes("quần") || catName.includes("jeans") || catName.includes("short");
  const defaultSizes = isShoes 
    ? ["38", "39", "40", "41", "42"] 
    : isPant 
      ? ["29", "30", "31", "32", "33"] 
      : ["S", "M", "L", "XL"];
  const rawSizes = [...new Set(product.productVariants?.map(v => v.attributeSize?.name).filter(Boolean))];
  const sizes = rawSizes.length > 0 ? rawSizes : defaultSizes;
  const colors = [...new Set(product.productVariants?.map(v => v.attributeColor?.name).filter(Boolean))];
  const images = [product.image, ...product.productImages?.map(img => img.imageUrl), ...product.productVariants?.map(v => v.image)].filter(Boolean);

  return (
    <div className="bg-white min-h-screen py-12 lg:py-24 px-6 lg:px-12 animate-fade-in">
      <div className="max-w-[1440px] mx-auto">
        
        {/* Breadcrumbs */}
        <div className="flex items-center space-x-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-12">
           <Link href="/" className="hover:text-black">TRANG CHỦ</Link>
           <ChevronRight size={10} />
           <Link href="/san-pham" className="hover:text-black">SẢN PHẨM</Link>
           <ChevronRight size={10} />
           <span className="text-black">{product.name}</span>
        </div>

        <div className="flex flex-col lg:flex-row gap-16 lg:gap-24">
          
          {/* 1. LEFT: IMAGE GALLERY */}
          <div className="lg:w-3/5 space-y-6">
             <div className="relative aspect-[4/5] overflow-hidden bg-gray-50 border border-gray-100 group shadow-2xl flex items-center justify-center">
                <Image
                  src={formatImageUrl(activeImage)}
                  alt={product.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-contain p-4 transition-transform duration-1000 group-hover:scale-105 cursor-zoom-in"
                />
                <div className="absolute top-6 left-6">
                   <span className="bg-black text-white text-[10px] font-black uppercase tracking-[0.3em] px-5 py-2 italic shadow-2xl">TRAPSTAR ® ORIGINAL</span>
                </div>
                <button className="absolute bottom-6 right-6 p-4 bg-white/80 backdrop-blur-md rounded-full shadow-xl hover:bg-black hover:text-white transition-all duration-500">
                   <Share2 size={20} />
                </button>
             </div>
             
             {/* Thumbnail Gallery */}
             <div className="grid grid-cols-5 gap-4">
                {images.map((img, i) => (
                  <div 
                    key={i} 
                    onClick={() => setActiveImage(img)}
                    className={`relative aspect-[4/5] bg-gray-50 border cursor-pointer overflow-hidden transition-all duration-500 hover:shadow-xl ${activeImage === img ? 'border-black scale-95 shadow-inner' : 'border-gray-100 opacity-60 hover:opacity-100'}`}
                  >
                     <Image src={formatImageUrl(img)} fill sizes="20vw" className="object-contain p-1" alt={`Thumb ${i}`} />
                  </div>
                ))}
             </div>
          </div>

          {/* 2. RIGHT: PRODUCT INFO */}
          <div className="lg:w-2/5 space-y-12">
            <div className="space-y-6">
              <div className="flex justify-between items-start">
                 <div className="space-y-2">
                    <div className="flex items-center space-x-3">
                      <span className="text-[10px] font-black uppercase tracking-[0.4em] text-red-600">{product.category?.name || "COLLECTION"}</span>
                      {isFlashSale && (
                        <span className="flex items-center space-x-1.5 bg-red-600 text-white text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-sm animate-pulse">
                          <Flame size={10} />
                          <span>FLASH SALE -{flashDiscount}%</span>
                        </span>
                      )}
                    </div>
                    <h1 className="text-4xl lg:text-6xl font-black uppercase tracking-tighter italic leading-[0.9]">{product.name}</h1>
                 </div>
                 <button className="p-3 border border-gray-100 rounded-full hover:bg-red-50 hover:text-red-500 hover:border-red-100 transition-all duration-500">
                    <Heart size={24} />
                 </button>
              </div>
              
              <div className="flex items-center space-x-6 border-y border-gray-100 py-8">
                  {isFlashSale && flashSalePrice > 0 ? (
                    <>
                      <p className="text-4xl font-black italic tracking-tighter text-red-600">
                        {Number(flashSalePrice).toLocaleString("vi-VN")}₫
                      </p>
                      <span className="text-xl font-bold text-gray-300 line-through tracking-tighter">
                        {Number(product.price).toLocaleString("vi-VN")}₫
                      </span>
                      <span className="bg-red-600 text-white px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-sm italic">-{flashDiscount}%</span>
                    </>
                  ) : (
                    <>
                      <p className="text-4xl font-black italic tracking-tighter text-black">
                        {Number(product.price).toLocaleString("vi-VN")}₫
                      </p>
                      {product.discountPrice > 0 && (
                        <span className="text-xl font-bold text-gray-300 line-through tracking-tighter">
                          {Number(product.discountPrice).toLocaleString("vi-VN")}₫
                        </span>
                      )}
                    </>
                  )}
                 <span className="bg-black/5 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-gray-500 ml-auto">SKU: {product.sku || "DC-2024"}</span>
              </div>
            </div>

            {/* Color Selection (if available) */}
            {colors.length > 0 && (
              <div className="space-y-4">
                 <span className="text-[10px] font-black uppercase tracking-widest flex items-center">MÀU SẮC: <span className="ml-2 text-gray-400 font-bold">{selectedColor}</span></span>
                 <div className="flex flex-wrap gap-4">
                    {colors.map(color => (
                       <button 
                         key={color} 
                         onClick={() => setSelectedColor(color)}
                         className={`px-6 py-3 border text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${selectedColor === color ? 'bg-black text-white border-black shadow-xl' : 'bg-white text-black border-gray-100 hover:border-black'}`}
                       >
                          {color}
                       </button>
                    ))}
                 </div>
              </div>
            )}

            {/* Size Selection */}
            <div className="space-y-4">
               <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black uppercase tracking-widest flex items-center">KÍCH THƯỚC: <span className="ml-2 text-gray-400 font-bold">{selectedSize}</span></span>
                  <button 
                     onClick={openSizeGuide}
                     className="flex items-center text-[10px] font-black uppercase tracking-widest underline underline-offset-8 decoration-1 hover:text-red-600 transition"
                  >
                     <Ruler size={14} className="mr-2" /> BẢNG SIZE
                  </button>
               </div>
               <div className="grid grid-cols-4 gap-3">
                  {(sizes.length > 0 ? sizes : ["S", "M", "L", "XL"]).map(size => (
                    <button 
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`h-16 flex items-center justify-center text-xs font-black transition-all border shadow-sm ${selectedSize === size ? 'bg-black text-white border-black shadow-2xl scale-105' : 'bg-white text-black border-gray-100 hover:border-black'}`}
                    >
                      {size}
                    </button>
                  ))}
               </div>
            </div>

            {/* Description Accordion Mockup */}
            <div className="space-y-4 pt-4">
               <div className="border-t border-gray-100 pt-6">
                  <div className="flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest text-red-600 mb-4">
                     <Info size={14} /> <span>MÔ TẢ SẢN PHẨM</span>
                  </div>
                  <p className="text-xs text-gray-500 leading-relaxed font-bold uppercase tracking-wider">
                    {product.description || "Thiết kế hiện đại, chất liệu cao cấp mang lại sự thoải mái tối đa cho người mặc. Một sản phẩm không thể thiếu trong tủ đồ của các tín đồ Streetwear."}
                  </p>
               </div>
               <div className="grid grid-cols-2 gap-4 text-[10px] font-black uppercase tracking-widest text-gray-400 italic">
                  <p>MATERIAL: {product.material || "COTTON 100%"}</p>
                  <p>FIT: {product.fit || "OVERSIZE"}</p>
               </div>
            </div>

            {/* Actions */}
            <div className="space-y-6 pt-10 sticky bottom-0 bg-white/80 backdrop-blur-md pb-6 z-10 border-t border-gray-50">
               <div className="flex items-center space-x-8">
                  <span className="text-[10px] font-black uppercase tracking-widest">SỐ LƯỢNG</span>
                  <div className="flex items-center border border-gray-100 bg-gray-50/50 p-1">
                     <button onClick={() => setQuantity(q => Math.max(1, q-1))} className="w-12 h-12 flex items-center justify-center hover:bg-black hover:text-white transition duration-500"><Minus size={14} /></button>
                     <span className="w-16 text-center font-black text-sm">{quantity}</span>
                     <button onClick={() => setQuantity(q => q+1)} className="w-12 h-12 flex items-center justify-center hover:bg-black hover:text-white transition duration-500"><Plus size={14} /></button>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <button
                   onClick={() => addToCart(false)}
                   className="btn-secondary !py-5"
                 >
                   THÊM VÀO GIỎ
                 </button>
                 <button
                   onClick={() => addToCart(true)}
                   className="btn-primary !py-5"
                 >
                   MUA NGAY <ChevronRight size={16} className="ml-2" />
                 </button>
               </div>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-6 pt-12 border-t border-gray-100">
               {[
                 { icon: Truck, text: "GIAO HÀNG TOÀN QUỐC" },
                 { icon: RefreshCcw, text: "ĐỔI TRẢ 7 NGÀY" },
                 { icon: ShieldCheck, text: "CHÍNH HÃNG 100%" }
               ].map((badge, i) => (
                 <div key={i} className="flex flex-col items-center text-center space-y-3 opacity-40 hover:opacity-100 transition-opacity duration-500">
                    <badge.icon size={20} strokeWidth={1.5} />
                    <span className="text-[7px] font-black uppercase tracking-[0.3em] leading-tight">{badge.text}</span>
                 </div>
               ))}
            </div>
          </div>
        </div>

        {/* REVIEWS SECTION */}
        <div className="mt-24 pt-12 border-t border-gray-100 animate-up">
           <h2 className="text-3xl font-black uppercase italic tracking-tighter mb-8">ĐÁNH GIÁ SẢN PHẨM</h2>
           
           <div className="flex flex-col lg:flex-row gap-12">
              <div className="lg:w-1/2 space-y-6">
                 {(() => {
                    const mockReviews = [
                      {
                        id: "mock-1",
                        user: { fullName: "Nguyễn Hoàng Nam" },
                        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                        rating: 5,
                        comment: "Sản phẩm cực kỳ chất lượng, vải dày dặn, form dáng oversize đúng gu street style. Đóng gói cẩn thận và giao hàng siêu nhanh. Sẽ tiếp tục ủng hộ Trapstar!",
                        imageUrl: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&q=80"
                      },
                      {
                        id: "mock-2",
                        user: { fullName: "Trần Minh Thư" },
                        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                        rating: 5,
                        comment: "Áo mặc siêu thoải mái, chất cotton 100% thấm hút mồ hôi tốt. Đường may sắc sảo không có chỉ thừa. Ảnh mặc feedback cho shop nè.",
                        imageUrl: "https://images.unsplash.com/photo-1554568218-0f1715e72254?w=400&q=80"
                      }
                    ];
                    const displayReviews = reviews.length > 0 ? reviews : mockReviews;

                    return (
                      <div className="space-y-8 max-h-[500px] overflow-y-auto pr-4">
                         {displayReviews.map(rv => (
                            <div key={rv.id} className="border-b border-gray-50 pb-6 space-y-3">
                               <div className="flex justify-between items-center">
                                  <span className="font-black text-sm uppercase tracking-wider">{rv.user?.fullName || rv.user?.username || "Ẩn danh"}</span>
                                  <span className="text-xs text-gray-400">{new Date(rv.createdAt).toLocaleDateString("vi-VN")}</span>
                               </div>
                               <div className="flex space-x-1 text-black">
                                  {[...Array(5)].map((_, i) => <Star key={i} size={14} fill={i < rv.rating ? "currentColor" : "none"} strokeWidth={i < rv.rating ? 0 : 1} />)}
                                </div>
                               <p className="text-sm text-gray-650 leading-relaxed">{rv.comment}</p>
                               {rv.imageUrl && (
                                 <div className="mt-2 relative w-24 h-24 border border-gray-150 rounded overflow-hidden">
                                   <img src={formatImageUrl(rv.imageUrl)} alt="Review Image" className="w-full h-full object-cover" />
                                 </div>
                               )}
                            </div>
                         ))}
                      </div>
                    );
                 })()}
              </div>

              <div className="lg:w-1/2 bg-gray-50 p-8 rounded-lg border border-gray-100">
                 <h3 className="font-black text-sm uppercase tracking-widest mb-6">VIẾT ĐÁNH GIÁ CỦA BẠN</h3>
                 <div className="space-y-4">
                    <div>
                       <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Đánh giá (Sao)</label>
                       <div className="flex space-x-2">
                          {[1,2,3,4,5].map(star => (
                             <button key={star} onClick={() => setRating(star)} className={`transition ${rating >= star ? 'text-black' : 'text-gray-300'}`}>
                                <Star size={24} fill={rating >= star ? "currentColor" : "none"} />
                             </button>
                          ))}
                       </div>
                    </div>
                    <div>
                       <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Nội dung</label>
                       <textarea 
                          className="w-full border border-gray-200 p-4 text-sm bg-white focus:outline-none focus:border-black transition"
                          rows={4}
                          placeholder="Sản phẩm này thế nào?"
                          value={comment}
                          onChange={e => setComment(e.target.value)}
                       />
                    </div>
                    <div>
                       <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Ảnh thực tế (Tùy chọn)</label>
                       <input 
                          type="file" 
                          accept="image/*"
                          className="text-xs w-full"
                          onChange={e => setReviewFile(e.target.files[0])}
                       />
                    </div>
                    <button 
                       className="btn-primary w-full !py-4 mt-4" 
                       onClick={submitReview}
                       disabled={reviewLoading}
                    >
                       {reviewLoading ? "ĐANG GỬI..." : "GỬI ĐÁNH GIÁ"}
                    </button>
                 </div>
              </div>
           </div>
        </div>

        {/* 3. RELATED PRODUCTS */}
        {related.length > 0 && (
          <div className="mt-48 pt-24 border-t border-gray-100 space-y-20 animate-up">
            <div className="flex flex-col items-center space-y-4 text-center">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 italic">You may also like</span>
              <h2 className="text-4xl lg:text-6xl font-black uppercase italic tracking-tighter">CÓ THỂ BẠN THÍCH</h2>
            </div>
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {related.map((item, index) => (
                <div
                  key={item.id}
                  className="group cursor-pointer space-y-6"
                  onClick={() => router.push(`/san-pham/${item.id}`)}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-gray-50 border border-gray-100 shadow-sm group-hover:shadow-2xl transition-all duration-700">
                    <Image
                      src={formatImageUrl(item.image)}
                      alt={item.name}
                      fill
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="object-contain group-hover:scale-105 transition duration-[2000ms]"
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

        {/* 4. RECENTLY VIEWED PRODUCTS */}
        {recentlyViewed.length > 0 && (
          <div className="mt-32 pt-24 border-t border-gray-100 space-y-20 animate-up">
            <div className="flex flex-col items-center space-y-4 text-center">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 italic">Recently viewed</span>
              <h2 className="text-4xl lg:text-6xl font-black uppercase italic tracking-tighter">SẢN PHẨM ĐÃ XEM GẦN ĐÂY</h2>
            </div>
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {recentlyViewed.map((item, index) => (
                <div
                  key={item.id}
                  className="group cursor-pointer space-y-6"
                  onClick={() => router.push(`/san-pham/${item.id}`)}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-gray-50 border border-gray-100 shadow-sm group-hover:shadow-2xl transition-all duration-700">
                    <Image
                      src={formatImageUrl(item.image)}
                      alt={item.name}
                      fill
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="object-contain group-hover:scale-105 transition duration-[2000ms]"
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

      {/* SIZE GUIDE MODAL */}
      {showSizeGuide && (
        <div 
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 md:p-6"
          onClick={() => setShowSizeGuide(false)}
        >
          <div 
            className="bg-white max-w-3xl w-full relative overflow-hidden shadow-2xl animate-slideUp"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-8 py-6 border-b border-gray-100">
              <div className="flex items-center space-x-3">
                <Ruler size={18} className="text-red-600" />
                <h3 className="text-lg font-black uppercase tracking-widest italic">BẢNG SIZE</h3>
              </div>
              <button 
                onClick={() => setShowSizeGuide(false)} 
                className="w-10 h-10 flex items-center justify-center text-gray-300 hover:text-black hover:bg-gray-50 transition-all duration-300"
              >
                <X size={20} />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-100 px-8 overflow-x-auto">
              {sizeGuideCategories.map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => setActiveSizeTab(cat.key)}
                  className={`relative px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 whitespace-nowrap ${
                    activeSizeTab === cat.key
                      ? 'text-black'
                      : 'text-gray-300 hover:text-gray-500'
                  }`}
                >
                  {cat.label}
                  {activeSizeTab === cat.key && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-red-600 transition-all duration-500" />
                  )}
                </button>
              ))}
            </div>

            {/* Image Content */}
            <div className="p-6 md:p-8 bg-[#fafafa] max-h-[65vh] overflow-y-auto">
              {sizeGuideCategories.map((cat) => (
                <div
                  key={cat.key}
                  className={`transition-all duration-500 ${activeSizeTab === cat.key ? 'block opacity-100' : 'hidden opacity-0'}`}
                >
                  {cat.image ? (
                    <div className="relative w-full bg-white border border-gray-100 shadow-sm">
                      <img
                        src={cat.image}
                        alt={`Bảng size ${cat.label}`}
                        className="w-full h-auto object-contain"
                      />
                    </div>
                  ) : (
                    <div className="w-full bg-white border border-gray-100 shadow-md p-6 rounded-md overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs md:text-sm">
                        <thead>
                          <tr className="border-b-2 border-black font-black uppercase tracking-wider text-[10px] md:text-xs">
                            <th className="py-3 px-4">Size EU</th>
                            <th className="py-3 px-4">Size US</th>
                            <th className="py-3 px-4">Size UK</th>
                            <th className="py-3 px-4">Chiều dài chân (CM)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 font-medium text-gray-700">
                          {[
                            { eu: "38", us: "5.5", uk: "5", cm: "24.0" },
                            { eu: "39", us: "6.5", uk: "6", cm: "24.5" },
                            { eu: "40", us: "7.0", uk: "6.5", cm: "25.0" },
                            { eu: "41", us: "8.0", uk: "7.5", cm: "26.0" },
                            { eu: "42", us: "8.5", uk: "8.0", cm: "26.5" },
                            { eu: "43", us: "9.5", uk: "9.0", cm: "27.5" },
                            { eu: "44", us: "10.0", uk: "9.5", cm: "28.0" }
                          ].map((row, idx) => (
                            <tr key={idx} className="hover:bg-gray-50 transition">
                              <td className="py-3 px-4 font-black text-black">{row.eu}</td>
                              <td className="py-3 px-4">{row.us}</td>
                              <td className="py-3 px-4">{row.uk}</td>
                              <td className="py-3 px-4 italic text-red-650">{row.cm} cm</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="px-8 py-5 border-t border-gray-100 bg-white">
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 text-center italic">
                * Thông số thực tế có thể chênh lệch 0.5 - 1cm. Liên hệ CSKH nếu cần tư vấn thêm.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SUCCESS MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-md p-6 animate-fadeIn">
          <div className="bg-white max-w-lg w-full relative overflow-hidden animate-slideUp shadow-2xl border border-white/20">
            <button onClick={() => setShowModal(false)} className="absolute top-6 right-6 text-gray-300 hover:text-black transition-all duration-500 z-10 p-2"><X size={24} /></button>
            <div className="p-12 text-center space-y-10">
               <div className="w-24 h-24 bg-black text-white rounded-full flex items-center justify-center mx-auto shadow-2xl animate-bounce">
                  <CheckCircle2 size={48} />
               </div>
               <div className="space-y-3">
                  <h3 className="text-2xl font-black uppercase tracking-widest italic">THÀNH CÔNG</h3>
                  <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em]">{product.name} đã được thêm vào giỏ hàng của bạn.</p>
               </div>
               <div className="grid grid-cols-1 gap-4">
                 <button onClick={() => router.push("/gio-hang")} className="btn-primary w-full !py-5">XEM GIỎ HÀNG</button>
                 <button onClick={() => setShowModal(false)} className="btn-secondary w-full !py-5">TIẾP TỤC MUA SẮM</button>
               </div>
            </div>
         </div>
        </div>
      )}
    </div>
  );
}
