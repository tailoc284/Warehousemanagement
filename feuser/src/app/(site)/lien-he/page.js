"use client";
import { useState } from "react";
import { Mail, Phone, MapPin, Send, Facebook, Instagram, Youtube } from "lucide-react";
import axiosInstance from "@/utils/axios";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    content: "",
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      await axiosInstance.post("/Contacts", {
        FullName: form.name,
        Email: form.email,
        Phone: form.phone,
        Message: form.content,
      });
      setStatus({ type: "success", text: "Cảm ơn bạn đã liên hệ. Chúng tôi sẽ phản hồi sớm nhất!" });
      setForm({ name: "", email: "", phone: "", content: "" });
    } catch (error) {
      console.error("Error submitting contact:", error);
      setStatus({ type: "error", text: "Có lỗi xảy ra khi gửi liên hệ. Vui lòng thử lại sau." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white min-h-screen py-24 px-6 lg:px-12">
      <div className="max-w-[1440px] mx-auto">
        <div className="flex flex-col lg:flex-row gap-24">
          
          {/* LEFT: INFO */}
          <div className="lg:w-1/3 space-y-16">
            <div className="space-y-6">
              <h1 className="text-4xl lg:text-5xl font-black uppercase tracking-tighter italic leading-none">Liên hệ với chúng tôi</h1>
              <p className="text-sm text-gray-400 font-medium leading-relaxed uppercase tracking-widest">Chúng tôi luôn lắng nghe ý kiến của bạn.</p>
            </div>

            <div className="space-y-10">
               <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-black text-white flex items-center justify-center rounded-full flex-shrink-0 shadow-lg">
                     <MapPin size={20} />
                  </div>
                  <div>
                     <h3 className="text-xs font-black uppercase tracking-widest mb-1">Địa chỉ</h3>
                     <p className="text-sm text-gray-600 font-medium">160 Nguyễn Cư Trinh, Phường Cầu Ông Lãnh, Quận 1, TP.HCM</p>
                  </div>
               </div>

               <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-black text-white flex items-center justify-center rounded-full flex-shrink-0 shadow-lg">
                     <Phone size={20} />
                  </div>
                  <div>
                     <h3 className="text-xs font-black uppercase tracking-widest mb-1">Hotline</h3>
                     <p className="text-sm text-gray-600 font-medium">0933 800 190 (Mua hàng)</p>
                     <p className="text-sm text-gray-600 font-medium">0933 800 190 (Hỗ trợ)</p>
                  </div>
               </div>

               <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-black text-white flex items-center justify-center rounded-full flex-shrink-0 shadow-lg">
                     <Mail size={20} />
                  </div>
                  <div>
                     <h3 className="text-xs font-black uppercase tracking-widest mb-1">Email</h3>
                     <p className="text-sm text-gray-600 font-medium">contact@trapstar.vn</p>
                  </div>
               </div>
            </div>

            <div className="pt-10 border-t border-gray-100">
               <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-6">Kết nối với Trapstar</h3>
               <div className="flex space-x-4">
                  <a href="#" className="w-10 h-10 border border-gray-200 rounded-full flex items-center justify-center hover:bg-black hover:text-white transition"><Facebook size={18} /></a>
                  <a href="#" className="w-10 h-10 border border-gray-200 rounded-full flex items-center justify-center hover:bg-black hover:text-white transition"><Instagram size={18} /></a>
                  <a href="#" className="w-10 h-10 border border-gray-200 rounded-full flex items-center justify-center hover:bg-black hover:text-white transition"><Youtube size={18} /></a>
               </div>
            </div>
          </div>

          {/* RIGHT: FORM */}
          <div className="lg:w-2/3">
             <div className="bg-gray-50/50 border border-gray-100 p-8 lg:p-16 rounded-sm shadow-sm">
                <h2 className="text-2xl font-black uppercase tracking-tighter italic mb-10">Gửi lời nhắn cho chúng tôi</h2>
                
                {status && (
                  <div className={`p-4 mb-8 text-xs font-bold uppercase tracking-widest border ${status.type === 'success' ? 'bg-green-50 border-green-200 text-green-600' : 'bg-red-50 border-red-200 text-red-600'}`}>
                    {status.text}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Họ và tên</label>
                      <input 
                        type="text" 
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        required
                        className="w-full bg-white border border-gray-200 p-4 text-sm font-medium focus:border-black outline-none transition"
                        placeholder="Nhập tên của bạn..."
                      />
                   </div>

                   <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Email</label>
                      <input 
                        type="email" 
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        required
                        className="w-full bg-white border border-gray-200 p-4 text-sm font-medium focus:border-black outline-none transition"
                        placeholder="Nhập email của bạn..."
                      />
                   </div>

                   <div className="space-y-2 md:col-span-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Số điện thoại</label>
                      <input 
                        type="text" 
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        required
                        className="w-full bg-white border border-gray-200 p-4 text-sm font-medium focus:border-black outline-none transition"
                        placeholder="Nhập số điện thoại..."
                      />
                   </div>

                   <div className="space-y-2 md:col-span-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Nội dung</label>
                      <textarea 
                        name="content"
                        value={form.content}
                        onChange={handleChange}
                        required
                        className="w-full bg-white border border-gray-200 p-4 text-sm font-medium focus:border-black outline-none transition h-40 resize-none"
                        placeholder="Chúng tôi có thể giúp gì cho bạn?"
                      ></textarea>
                   </div>

                   <div className="md:col-span-2 pt-4">
                      <button 
                        disabled={loading}
                        className="bg-black text-white px-12 py-5 font-black uppercase tracking-widest hover:bg-gray-800 transition flex items-center justify-center disabled:opacity-50 shadow-xl"
                      >
                         {loading ? "Đang gửi..." : "Gửi liên hệ"}
                         {!loading && <Send size={18} className="ml-2" />}
                      </button>
                   </div>
                </form>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}
