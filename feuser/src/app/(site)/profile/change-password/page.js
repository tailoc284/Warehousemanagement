"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axiosInstance from "@/utils/axios";
import { Lock, ArrowLeft, Loader2, ShieldCheck, KeyRound } from "lucide-react";

export default function ChangePasswordPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    current_password: "",
    new_password: "",
    new_password_confirmation: "",
  });

  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessage({ type: "", text: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const res = await axiosInstance.put("/Users/change-password", {
        CurrentPassword: form.current_password,
        NewPassword: form.new_password,
        NewPasswordConfirmation: form.new_password_confirmation
      });

      if (res.status === 200) {
        setMessage({ type: "success", text: "✅ Đổi mật khẩu thành công!" });
        setForm({
          current_password: "",
          new_password: "",
          new_password_confirmation: "",
        });
        setTimeout(() => router.push("/profile"), 1500);
      }
    } catch (err) {
      console.error("🚨 Lỗi FE:", err);
      const errorMsg = err.response?.data?.message || "Không thể đổi mật khẩu. Vui lòng kiểm tra lại.";
      setMessage({ type: "error", text: `❌ ${errorMsg}` });
      
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.push("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white min-h-screen py-24 px-6 lg:px-12 flex items-center justify-center">
      <div className="max-w-xl w-full">
        
        {/* Header */}
        <div className="mb-16 text-center space-y-6">
           <button onClick={() => router.back()} className="inline-flex items-center text-[10px] font-black uppercase tracking-widest hover:opacity-50 transition border-b border-black pb-1 italic">
              <ArrowLeft size={14} className="mr-2" /> Quay lại hồ sơ
           </button>
           <h1 className="text-4xl lg:text-5xl font-black uppercase tracking-tighter italic leading-none">BẢO MẬT <br/> TÀI KHOẢN</h1>
           <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">Đổi mật khẩu định kỳ để bảo vệ tài khoản</p>
        </div>

        {message.text && (
          <div className={`mb-10 p-6 text-[10px] font-black uppercase tracking-widest text-center border ${message.type === 'success' ? 'bg-green-50 border-green-100 text-green-600' : 'bg-red-50 border-red-100 text-red-600'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-12 bg-gray-50 p-12 rounded-3xl shadow-sm border border-gray-100">
           
           <div className="space-y-8">
              {[
                { name: "current_password", label: "Mật khẩu hiện tại", icon: <Lock size={14} /> },
                { name: "new_password", label: "Mật khẩu mới", icon: <KeyRound size={14} /> },
                { name: "new_password_confirmation", label: "Xác nhận mật khẩu mới", icon: <ShieldCheck size={14} /> },
              ].map((field) => (
                <div key={field.name} className="space-y-3">
                  <label className="flex items-center text-[10px] font-black uppercase tracking-widest text-gray-400">
                    {field.icon} <span className="ml-2">{field.label}</span>
                  </label>
                  <input
                    type="password"
                    name={field.name}
                    value={form[field.name]}
                    onChange={handleChange}
                    className="w-full bg-white border-b-2 border-gray-200 focus:border-black py-4 px-4 text-sm font-bold outline-none transition-all rounded-xl"
                    required
                  />
                </div>
              ))}
           </div>

           <button
             type="submit"
             disabled={loading}
             className="w-full bg-black text-white py-6 rounded-full text-[10px] font-black uppercase tracking-[0.4em] flex items-center justify-center hover:bg-red-600 hover:scale-[1.02] transition-all duration-500 shadow-2xl disabled:opacity-50"
           >
             {loading ? (
               <> <Loader2 size={16} className="animate-spin mr-3" /> ĐANG XỬ LÝ... </>
             ) : (
               <> ĐỔI MẬT KHẨU </>
             )}
           </button>

        </form>

        <p className="mt-12 text-[8px] text-gray-400 font-black uppercase tracking-[0.2em] text-center italic">
           Powered by Trapstar Security Studio ®
        </p>
      </div>
    </div>
  );
}
