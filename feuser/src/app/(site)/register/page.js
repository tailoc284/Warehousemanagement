"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import config from "@/utils/config";
import { ArrowRight, User, Lock, Mail, Phone, ChevronLeft, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    username: "",
    phone: "",
    email: "",
    password: "",
    password_confirmation: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.password !== form.password_confirmation) {
      setError("MẬT KHẨU XÁC NHẬN KHÔNG KHỚP.");
      return;
    }

    setLoading(true);

    try {
      const authRes = await fetch(`${config.API_BASE_URL}/Users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: form.username,
          password: form.password,
          role: "ROLE_USER"
        }),
      });

      if (!authRes.ok) throw new Error(await authRes.text() || "Lỗi khi tạo tài khoản");

      setSuccess("ĐĂNG KÝ THÀNH CÔNG! ĐANG CHUYỂN HƯỚNG...");
      setTimeout(() => router.push("/login"), 2000);
    } catch (err) {
      setError(err.message || "Có lỗi xảy ra, vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 animate-fade-in relative overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-1/3 h-full bg-gray-50 -z-10 skew-x-12 transform translate-x-1/2"></div>
      
      <div className="w-full max-w-md space-y-10 relative z-10">
        
        {/* Header */}
        <div className="text-center space-y-6">
           <Link href="/" className="inline-block hover:scale-105 transition-transform duration-500">
              <img src="/logo.png" className="h-10 mx-auto" />
           </Link>
           <div className="space-y-2">
              <h1 className="text-4xl font-black italic tracking-tighter uppercase leading-none">JOIN THE CREW</h1>
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400">CREATE YOUR TRAPSTAR ® ACCOUNT</p>
           </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 animate-up">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 animate-shake">
               <p className="text-[10px] font-black text-red-600 uppercase tracking-widest">{error}</p>
            </div>
          )}
          {success && (
            <div className="bg-green-50 border-l-4 border-green-500 p-4 flex items-center space-x-3">
               <CheckCircle2 className="text-green-600" size={18} />
               <p className="text-[10px] font-black text-green-600 uppercase tracking-widest">{success}</p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4">
             <div className="relative group">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors">
                   <User size={16} />
                </div>
                <input
                  type="text"
                  name="name"
                  placeholder="FULL NAME"
                  onChange={handleChange}
                  className="w-full bg-gray-50 border-2 border-gray-50 px-14 py-4 text-[10px] font-black uppercase tracking-widest outline-none focus:bg-white focus:border-black transition-all duration-300"
                  required
                />
             </div>

             <div className="relative group">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors">
                   <Mail size={16} />
                </div>
                <input
                  type="email"
                  name="email"
                  placeholder="EMAIL ADDRESS"
                  onChange={handleChange}
                  className="w-full bg-gray-50 border-2 border-gray-50 px-14 py-4 text-[10px] font-black uppercase tracking-widest outline-none focus:bg-white focus:border-black transition-all duration-300"
                  required
                />
             </div>

             <div className="grid grid-cols-2 gap-4">
                <div className="relative group">
                   <input
                     type="text"
                     name="username"
                     placeholder="USERNAME"
                     onChange={handleChange}
                     className="w-full bg-gray-50 border-2 border-gray-50 px-6 py-4 text-[10px] font-black uppercase tracking-widest outline-none focus:bg-white focus:border-black transition-all duration-300"
                     required
                   />
                </div>
                <div className="relative group">
                   <input
                     type="text"
                     name="phone"
                     placeholder="PHONE"
                     onChange={handleChange}
                     className="w-full bg-gray-50 border-2 border-gray-50 px-6 py-4 text-[10px] font-black uppercase tracking-widest outline-none focus:bg-white focus:border-black transition-all duration-300"
                     required
                   />
                </div>
             </div>

             <div className="relative group">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors">
                   <Lock size={16} />
                </div>
                <input
                  type="password"
                  name="password"
                  placeholder="PASSWORD"
                  onChange={handleChange}
                  className="w-full bg-gray-50 border-2 border-gray-50 px-14 py-4 text-[10px] font-black uppercase tracking-widest outline-none focus:bg-white focus:border-black transition-all duration-300"
                  required
                />
             </div>

             <div className="relative group">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors">
                   <Lock size={16} />
                </div>
                <input
                  type="password"
                  name="password_confirmation"
                  placeholder="CONFIRM PASSWORD"
                  onChange={handleChange}
                  className="w-full bg-gray-50 border-2 border-gray-50 px-14 py-4 text-[10px] font-black uppercase tracking-widest outline-none focus:bg-white focus:border-black transition-all duration-300"
                  required
                />
             </div>
          </div>

          <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest leading-relaxed text-center px-4">
             BẰNG CÁCH NHẤN ĐĂNG KÝ, BẠN ĐỒNG Ý VỚI CÁC <span className="text-black underline cursor-pointer">ĐIỀU KHOẢN DỊCH VỤ</span> VÀ <span className="text-black underline cursor-pointer">CHÍNH SÁCH BẢO MẬT</span> CỦA TRAPSTAR ®.
          </p>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full !py-6 text-xs shadow-2xl mt-4"
          >
            {loading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
          </button>
        </form>

        {/* Footer */}
        <div className="pt-8 border-t border-gray-100 text-center space-y-6">
           <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
              ĐÃ CÓ TÀI KHOẢN?
           </p>
           <Link href="/login" className="btn-secondary w-full !py-5">
              ĐĂNG NHẬP NGAY
           </Link>
           <Link href="/" className="flex items-center justify-center text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black transition group">
              <ChevronLeft size={14} className="mr-2 group-hover:-translate-x-2 transition-transform" /> TRỞ VỀ TRANG CHỦ
           </Link>
        </div>
      </div>
    </div>
  );
}
