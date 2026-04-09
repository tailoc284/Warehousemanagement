"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import config from "@/utils/config";
import { ArrowRight, User, Lock, Mail, ChevronLeft } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    username: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${config.API_BASE_URL}/Users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Đăng nhập thất bại");

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      router.push("/");
      window.dispatchEvent(new Event("user-updated"));
    } catch (err) {
      setError(err.message || "Tài khoản hoặc mật khẩu không chính xác.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 animate-fade-in relative overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-gray-50 rounded-full blur-3xl opacity-50"></div>
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-gray-100 rounded-full blur-3xl opacity-50"></div>

      <div className="w-full max-w-md space-y-12 relative z-10">
        
        {/* Header */}
        <div className="text-center space-y-6">
           <Link href="/" className="inline-block hover:scale-105 transition-transform duration-500">
              <img src="/logo.png" className="h-12 mx-auto" />
           </Link>
           <div className="space-y-2">
              <h1 className="text-4xl font-black italic tracking-tighter uppercase leading-none">MEMBER LOGIN</h1>
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400">TRAPSTAR ® OFFICIAL STUDIO</p>
           </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6 animate-up">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 animate-shake">
               <p className="text-[10px] font-black text-red-600 uppercase tracking-widest leading-relaxed">{error}</p>
            </div>
          )}

          <div className="space-y-6">
             <div className="relative group">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors">
                   <User size={18} />
                </div>
                <input
                  type="text"
                  name="username"
                  placeholder="USERNAME / EMAIL"
                  onChange={handleChange}
                  className="w-full bg-gray-50 border-2 border-gray-50 px-14 py-5 text-[10px] font-black uppercase tracking-widest outline-none focus:bg-white focus:border-black transition-all duration-300"
                  required
                />
             </div>

             <div className="relative group">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors">
                   <Lock size={18} />
                </div>
                <input
                  type="password"
                  name="password"
                  placeholder="PASSWORD"
                  onChange={handleChange}
                  className="w-full bg-gray-50 border-2 border-gray-50 px-14 py-5 text-[10px] font-black uppercase tracking-widest outline-none focus:bg-white focus:border-black transition-all duration-300"
                  required
                />
             </div>
          </div>

          <div className="flex justify-between items-center px-1">
             <label className="flex items-center space-x-2 cursor-pointer group">
                <input type="checkbox" className="w-4 h-4 border-2 border-gray-200 accent-black cursor-pointer" />
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 group-hover:text-black transition-colors">Ghi nhớ</span>
             </label>
             <Link href="/forgot-password" className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black transition-colors">Quên mật khẩu?</Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full !py-6 text-xs shadow-2xl"
          >
            {loading ? "AUTHENTICATING..." : "SIGN IN"}
          </button>
        </form>

        {/* Footer */}
        <div className="pt-8 border-t border-gray-100 text-center space-y-6">
           <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
              BẠN CHƯA CÓ TÀI KHOẢN?
           </p>
           <Link href="/register" className="btn-secondary w-full !py-5">
              ĐĂNG KÝ NGAY
           </Link>
           <Link href="/" className="flex items-center justify-center text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black transition group">
              <ChevronLeft size={14} className="mr-2 group-hover:-translate-x-2 transition-transform" /> TRỞ VỀ TRANG CHỦ
           </Link>
        </div>
      </div>

      <style jsx>{`
         @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
         }
         .animate-shake { animation: shake 0.4s ease-in-out; }
      `}</style>
    </div>
  );
}
