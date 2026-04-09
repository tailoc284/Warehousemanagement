"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import config, { formatImageUrl } from "@/utils/config";
import { Calendar, ArrowRight, ArrowLeft } from "lucide-react";

export default function PostListPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${config.API_BASE_URL}/BlogPosts`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setPosts(data);
        } else {
          setPosts([]);
        }
      })
      .catch((err) => {
        console.error("❌ Lỗi tải bài viết:", err);
        setPosts([]);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white space-y-6">
       <img src="/logo.png" className="h-12 animate-pulse" />
       <div className="w-48 h-0.5 bg-gray-50 overflow-hidden relative">
          <div className="absolute inset-0 bg-black animate-loadingProgress"></div>
       </div>
       <style jsx>{` @keyframes loading { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } } .animate-loadingProgress { animation: loading 1.2s infinite ease-in-out; } `}</style>
    </div>
  );

  return (
    <div className="bg-white min-h-screen animate-fade-in">
      
      {/* Header */}
      <div className="bg-[#fcfcfc] py-24 px-6 lg:px-12 border-b border-gray-100">
         <div className="max-w-[1440px] mx-auto flex flex-col items-center text-center space-y-8">
            <div className="space-y-4">
               <span className="text-[10px] font-black uppercase tracking-[0.6em] text-red-600 italic">Official Journal</span>
               <h1 className="text-6xl lg:text-9xl font-black uppercase tracking-tighter italic leading-none">THE BLOG</h1>
            </div>
            <p className="max-w-2xl text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 leading-relaxed italic">
               KHÁM PHÁ NHỮNG CÂU CHUYỆN, XU HƯỚNG VÀ CẢM HỨNG ĐẰNG SAU THƯƠNG HIỆU TRAPSTAR®
            </p>
         </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-24">
        
        <div className="mb-12">
           <Link href="/" className="inline-flex items-center text-[10px] font-black uppercase tracking-widest hover:text-red-600 transition group">
              <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-2 transition-transform" /> QUAY VỀ TRANG CHỦ
           </Link>
        </div>

        {posts.length === 0 ? (
          <div className="py-40 text-center space-y-6">
             <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-300">CHƯA CÓ BÀI VIẾT NÀO ĐƯỢC XUẤT BẢN</p>
             <Link href="/san-pham" className="btn-secondary inline-block">TIẾP TỤC MUA SẮM</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-24">
            {posts.map((post) => (
              <article key={post.id} className="group cursor-pointer space-y-6 animate-up">
                <Link href={`/bai-viet/${post.id}`} className="block relative aspect-[16/10] overflow-hidden bg-gray-50 border border-gray-100">
                  <img
                    src={formatImageUrl(post.featuredImageUrl || post.FeaturedImageUrl)}
                    alt={post.title}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-[1.5s]"
                    onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800"; }}
                  />
                </Link>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    <Calendar size={14} />
                    <span>{new Date(post.createdAt || post.CreatedAt).toLocaleDateString('vi-VN')}</span>
                  </div>
                  <Link href={`/bai-viet/${post.id}`}>
                    <h2 className="text-2xl font-black uppercase tracking-tight italic group-hover:text-red-600 transition-colors line-clamp-2 leading-none">
                      {post.title}
                    </h2>
                  </Link>
                  <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wider leading-relaxed line-clamp-3">
                    {post.summary || post.Summary || "Khám phá câu chuyện thời trang đường phố đầy cảm hứng cùng Trapstar..."}
                  </p>
                  <Link href={`/bai-viet/${post.id}`} className="inline-flex items-center text-[10px] font-black uppercase tracking-widest group/link">
                    ĐỌC TIẾP <ArrowRight size={16} className="ml-2 group-hover/link:translate-x-2 transition-transform" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
