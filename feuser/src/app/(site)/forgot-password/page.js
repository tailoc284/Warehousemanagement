"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import config from "@/utils/config";
import { ArrowRight, Mail, KeyRound, Lock, ChevronLeft, CheckCircle2, ShieldAlert } from "lucide-react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1: Send OTP, 2: Reset Password
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [testOtp, setTestOtp] = useState(""); // Helper for easy local development testing

  // Step 1: Send OTP to Email
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    setLoading(true);

    try {
      const res = await fetch(`${config.API_BASE_URL}/Users/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ Email: email }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Không thể gửi OTP. Vui lòng kiểm tra lại email.");
      }

      setMessage({ type: "success", text: "✅ " + data.message });
      
      // Developer helper: Save test OTP from network response if any
      if (data.testOtp) {
        setTestOtp(data.testOtp);
      }

      // Proceed to Step 2
      setTimeout(() => {
        setStep(2);
        setMessage({ type: "", text: "" });
      }, 1500);

    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP & Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: "Mật khẩu xác nhận không trùng khớp." });
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${config.API_BASE_URL}/Users/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Email: email,
          Otp: otp,
          NewPassword: newPassword,
          NewPasswordConfirmation: confirmPassword
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Đặt lại mật khẩu thất bại.");
      }

      setMessage({ type: "success", text: "✅ Đặt lại mật khẩu thành công! Đang chuyển hướng về trang đăng nhập..." });

      setTimeout(() => {
        router.push("/login");
      }, 2000);

    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-gray-50 rounded-full blur-3xl opacity-50"></div>
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-gray-100 rounded-full blur-3xl opacity-50"></div>

      <div className="w-full max-w-md space-y-10 relative z-10">
        
        {/* Header */}
        <div className="text-center space-y-5">
           <Link href="/" className="inline-block hover:scale-105 transition-transform duration-500">
              <img src="/logo.png" className="h-12 mx-auto" />
           </Link>
           <div className="space-y-2">
              <h1 className="text-4xl font-black italic tracking-tighter uppercase leading-none">
                {step === 1 ? "FORGOT PASSWORD" : "RESET PASSWORD"}
              </h1>
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400">
                TRAPSTAR ® OFFICIAL STUDIO
              </p>
           </div>
        </div>

        {/* Message Alert */}
        {message.text && (
          <div className={`border-l-4 p-4 ${message.type === "success" ? "bg-green-50 border-green-500" : "bg-red-50 border-red-500"}`}>
             <p className={`text-[10px] font-black uppercase tracking-widest leading-relaxed ${message.type === "success" ? "text-green-700" : "text-red-600"}`}>
                {message.text}
             </p>
          </div>
        )}



        {/* Step 1 Form: Request OTP */}
        {step === 1 && (
          <form onSubmit={handleSendOtp} className="space-y-6">
            <p className="text-xs text-gray-500 text-center leading-relaxed font-medium">
              Nhập email liên kết với tài khoản của bạn. Chúng tôi sẽ gửi một mã OTP gồm 6 chữ số để xác minh danh tính.
            </p>

            <div className="relative group">
               <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors">
                  <Mail size={18} />
               </div>
               <input
                 type="email"
                 placeholder="EMAIL LIÊN KẾT"
                 value={email}
                 onChange={(e) => setEmail(e.target.value)}
                 className="w-full bg-gray-50 border-2 border-gray-50 px-14 py-5 text-[10px] font-black uppercase tracking-widest outline-none focus:bg-white focus:border-black transition-all duration-300"
                 required
               />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full !py-6 text-xs shadow-2xl"
            >
              {loading ? "SENDING OTP..." : "REQUEST RESET CODE"}
            </button>
          </form>
        )}

        {/* Step 2 Form: Verify OTP and Reset Password */}
        {step === 2 && (
          <form onSubmit={handleResetPassword} className="space-y-6">
            <p className="text-xs text-gray-500 text-center leading-relaxed font-medium">
              Mã OTP đã được gửi về email <strong className="text-black">{email}</strong>. Vui lòng nhập mã và đặt mật khẩu mới của bạn.
            </p>

            <div className="space-y-4">
               {/* OTP Input */}
               <div className="relative group">
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors">
                     <KeyRound size={18} />
                  </div>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="MÃ OTP (6 CHỮ SỐ)"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="w-full bg-gray-50 border-2 border-gray-50 px-14 py-5 text-[10px] font-black uppercase tracking-[0.3em] text-center outline-none focus:bg-white focus:border-black transition-all duration-300"
                    required
                  />
               </div>

               {/* New Password */}
               <div className="relative group">
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors">
                     <Lock size={18} />
                  </div>
                  <input
                    type="password"
                    placeholder="MẬT KHẨU MỚI"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-gray-50 border-2 border-gray-50 px-14 py-5 text-[10px] font-black uppercase tracking-widest outline-none focus:bg-white focus:border-black transition-all duration-300"
                    required
                  />
               </div>

               {/* Confirm Password */}
               <div className="relative group">
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors">
                     <Lock size={18} />
                  </div>
                  <input
                    type="password"
                    placeholder="XÁC NHẬN MẬT KHẨU MỚI"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-gray-50 border-2 border-gray-50 px-14 py-5 text-[10px] font-black uppercase tracking-widest outline-none focus:bg-white focus:border-black transition-all duration-300"
                    required
                  />
               </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full !py-6 text-xs shadow-2xl"
            >
              {loading ? "RESETTING PASSWORD..." : "CONFIRM NEW PASSWORD"}
            </button>
          </form>
        )}

        {/* Footer */}
        <div className="pt-8 border-t border-gray-100 text-center space-y-6">
           {step === 2 && (
             <button 
               type="button"
               onClick={() => { setStep(1); setTestOtp(""); }}
               className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black transition-colors"
             >
               GỬI LẠI MÃ OTP KHÁC
             </button>
           )}
           
           <div>
             <Link href="/login" className="flex items-center justify-center text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black transition group">
                <ChevronLeft size={14} className="mr-2 group-hover:-translate-x-2 transition-transform" /> QUAY LẠI ĐĂNG NHẬP
             </Link>
           </div>
        </div>
      </div>
    </div>
  );
}
