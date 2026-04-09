"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import config, { formatImageUrl } from "@/utils/config";
import { Calendar, ArrowLeft, Share2, Facebook, Twitter, Link as LinkIcon } from "lucide-react";

export default function PostDetailPage() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    // Lấy chi tiết bài viết
    fetch(`${config.API_BASE_URL}/BlogPosts/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Không thể tải chi tiết bài viết');
        return res.json();
      })
      .then((data) => {
        setPost(data);
      })
      .catch((err) => console.error("❌ Lỗi tải chi tiết bài viết:", err))
      .finally(() => setLoading(false));

    // Lấy bài viết liên quan
    fetch(`${config.API_BASE_URL}/BlogPosts`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const filtered = data.filter((p) => p.id !== Number(id));
          setRelatedPosts(filtered.slice(0, 3));
        }
      })
      .catch((err) => console.error("❌ Lỗi tải bài viết liên quan:", err));
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white space-y-6">
       <div className="w-16 h-16 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (!post) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white space-y-8 p-6 text-center">
       <h1 className="text-4xl font-black uppercase tracking-tighter italic">KHÔNG TÌM THẤY BÀI VIẾT</h1>
       <Link href="/bai-viet" className="btn-primary">QUAY LẠI DANH SÁCH</Link>
    </div>
  );

  return (
    <div className="bg-white min-h-screen animate-fade-in">
      
      {/* Breadcrumb / Nav */}
      <div className="max-w-4xl mx-auto px-6 py-12">
         <Link href="/bai-viet" className="inline-flex items-center text-[10px] font-black uppercase tracking-widest hover:text-red-600 transition group">
            <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-2 transition-transform" /> BACK TO JOURNAL
         </Link>
      </div>

      {/* Hero Section */}
      <header className="max-w-4xl mx-auto px-6 space-y-8 text-center pb-20">
         <div className="flex items-center justify-center space-x-4 text-[10px] font-black text-red-600 uppercase tracking-[0.4em]">
            <Calendar size={14} />
            <span>{new Date(post.createdAt || post.CreatedAt).toLocaleDateString('vi-VN')}</span>
         </div>
         <h1 className="text-5xl lg:text-7xl font-black uppercase tracking-tighter italic leading-[0.9]">
            {post.title}
         </h1>
         <p className="text-xs lg:text-sm text-gray-400 font-bold uppercase tracking-[0.2em] leading-relaxed max-w-2xl mx-auto italic">
            {post.summary || post.Summary}
         </p>
      </header>

      {/* Featured Image */}
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 mb-24">
         <div className="relative aspect-video overflow-hidden shadow-2xl">
            <img
              src={formatImageUrl(post.featuredImageUrl || post.FeaturedImageUrl)}
              alt={post.title}
              className="w-full h-full object-cover grayscale-[0.3]"
              onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=1600"; }}
            />
         </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-6 pb-32">
         <div 
           className="prose prose-lg prose-black max-w-none 
                      prose-headings:font-black prose-headings:uppercase prose-headings:italic prose-headings:tracking-tighter
                      prose-p:text-gray-600 prose-p:leading-relaxed prose-p:uppercase prose-p:text-xs prose-p:tracking-widest prose-p:font-medium
                      prose-img:shadow-xl prose-img:border prose-img:border-gray-100"
           dangerouslySetInnerHTML={{ __html: post.content || post.Content }}
         />

         {/* Share */}
         <div className="mt-24 pt-12 border-t border-gray-100 flex flex-col items-center space-y-8">
            <div className="flex items-center space-x-4 text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">
               <Share2 size={16} /> <span>SHARE THIS STORY</span>
            </div>
            <div className="flex space-x-8">
               <button className="p-4 border border-gray-100 hover:bg-black hover:text-white transition-all duration-500 rounded-full"><Facebook size={20} /></button>
               <button className="p-4 border border-gray-100 hover:bg-black hover:text-white transition-all duration-500 rounded-full"><Twitter size={20} /></button>
               <button className="p-4 border border-gray-100 hover:bg-black hover:text-white transition-all duration-500 rounded-full"><LinkIcon size={20} /></button>
            </div>
         </div>
      </div>

      {/* Related Posts */}
      {relatedPosts.length > 0 && (
        <section className="bg-[#fcfcfc] py-32 border-t border-gray-100">
           <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
              <div className="mb-16 space-y-4">
                 <span className="text-[10px] font-black uppercase tracking-[0.4em] text-red-600">You might also like</span>
                 <h2 className="text-4xl font-black uppercase tracking-tighter italic">BÀI VIẾT LIÊN QUAN</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                 {relatedPosts.map((relPost) => (
                    <Link key={relPost.id} href={`/bai-viet/${relPost.id}`} className="group space-y-6">
                       <div className="aspect-[16/10] overflow-hidden bg-gray-100">
                          <img
                            src={formatImageUrl(relPost.featuredImageUrl || relPost.FeaturedImageUrl)}
                            alt={relPost.title}
                            className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-1000"
                          />
                       </div>
                       <div className="space-y-3">
                          <h3 className="text-lg font-black uppercase tracking-tight italic group-hover:text-red-600 transition-colors line-clamp-2">
                             {relPost.title}
                          </h3>
                          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 italic">READ STORY</p>
                       </div>
                    </Link>
                 ))}
              </div>
           </div>
        </section>
      )}
    </div>
  );
}
