"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import config, { formatImageUrl } from "@/utils/config";
import { ArrowRight, Calendar } from "lucide-react";

export default function PostNew({ posts: initialPosts = [] }) {
  const [posts, setPosts] = useState(initialPosts);
  const [loading, setLoading] = useState(initialPosts.length === 0);

  useEffect(() => {
    setPosts(initialPosts);
    setLoading(initialPosts.length === 0);
  }, [initialPosts]);

  useEffect(() => {
    if (posts.length === 0) {
      fetch(`${config.API_BASE_URL}/BlogPosts`)
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) {
            setPosts(data.slice(0, 3));
          } else {
            setPosts([]);
          }
        })
        .catch((err) => {
          console.error("❌ Lỗi tải bài viết:", err);
          setPosts([]);
        })
        .finally(() => setLoading(false));
    }
  }, [posts.length]);

  if (loading) return (
    <div className="py-20 flex justify-center">
       <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (posts.length === 0) return null;

  return (
    <section className="py-24 bg-white border-t border-gray-100">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
         
         <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
            <div className="space-y-4">
               <span className="text-[10px] font-black uppercase tracking-[0.4em] text-red-600">The Journal</span>
               <h2 className="text-5xl lg:text-7xl font-black italic tracking-tighter leading-none">BÀI VIẾT <br/> MỚI NHẤT</h2>
            </div>
            <Link href="/bai-viet" className="text-[10px] font-black uppercase tracking-widest underline underline-offset-8 hover:text-red-600 transition">XEM TẤT CẢ BÀI VIẾT</Link>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {posts.map((post) => (
               <article key={post.id} className="group cursor-pointer space-y-6">
                  <Link href={`/bai-viet/${post.id}`} className="block relative aspect-[16/10] overflow-hidden bg-gray-100">
                     <Image
                        src={formatImageUrl(post.featuredImageUrl || post.FeaturedImageUrl)}
                        alt={post.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700"
                     />
                  </Link>
                  
                  <div className="space-y-4">
                     <div className="flex items-center space-x-3 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                        <Calendar size={12} />
                        <span>{new Date(post.createdAt || post.CreatedAt).toLocaleDateString('vi-VN')}</span>
                     </div>
                     
                     <Link href={`/bai-viet/${post.id}`}>
                        <h3 className="text-xl font-black uppercase tracking-tight italic group-hover:text-red-600 transition-colors line-clamp-2">
                           {post.title}
                        </h3>
                     </Link>
                     
                     <p className="text-[11px] text-gray-500 font-medium uppercase tracking-wider leading-relaxed line-clamp-3">
                        {post.summary || post.Summary || "Khám phá câu chuyện đằng sau bộ sưu tập mới nhất của Trapstar..."}
                     </p>
                     
                     <Link href={`/bai-viet/${post.id}`} className="inline-flex items-center text-[10px] font-black uppercase tracking-widest group/link">
                        XEM CHI TIẾT <ArrowRight size={14} className="ml-2 group-hover/link:translate-x-2 transition-transform" />
                     </Link>
                  </div>
               </article>
            ))}
         </div>
      </div>
    </section>
  );
}
