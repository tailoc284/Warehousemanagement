"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import config, { formatImageUrl } from "@/utils/config";
import { Camera, ArrowLeft, Loader2, Save, User, Mail, Phone, MapPin, Calendar, Heart } from "lucide-react";
import Link from "next/link";

export default function EditProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    address: "",
    gender: "",
    birthday: "",
    avatarUrl: "",
  });
  
  const [avatarFile, setAvatarFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    const fetchUser = async () => {
      try {
        const res = await fetch(`${config.API_BASE_URL}/Users/profile`, {
          headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
        });
        if (!res.ok) throw new Error("Không lấy được thông tin người dùng");
        const data = await res.json();
        setUser({
          fullName: data.fullName || "",
          email: data.email || "",
          phoneNumber: data.phoneNumber || "",
          address: data.address || "",
          gender: data.gender || "",
          birthday: data.birthday ? data.birthday.split('T')[0] : "",
          avatarUrl: data.avatarUrl || ""
        });
      } catch (err) {
        console.error(err);
        setMessage({ type: "error", text: "Không thể tải thông tin người dùng." });
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [router]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ type: "", text: "" });

    try {
      let currentAvatarUrl = user.avatarUrl;
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }

      if (avatarFile) {
        const fileData = new FormData();
        fileData.append("file", avatarFile);
        const uploadRes = await fetch(`${config.API_BASE_URL}/FileUpload`, {
           method: "POST",
           body: fileData
        });
        if (uploadRes.ok) {
           const uploadData = await uploadRes.json();
           currentAvatarUrl = uploadData.url;
        }
      }

      const res = await fetch(`${config.API_BASE_URL}/Users/update-profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: JSON.stringify({
           FullName: user.fullName || null,
           Email: user.email || null,
           PhoneNumber: user.phoneNumber || null,
           Address: user.address || null,
           Gender: user.gender || null,
           Birthday: user.birthday && user.birthday.trim() !== "" ? user.birthday : null,
           AvatarUrl: currentAvatarUrl || null
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage({ type: "error", text: data?.message || "Lỗi cập nhật hồ sơ" });
        return;
      }

      localStorage.setItem("user", JSON.stringify(data.user));
      window.dispatchEvent(new Event("user-updated"));
      setMessage({ type: "success", text: "✅ Cập nhật hồ sơ thành công!" });

      setTimeout(() => router.push("/profile"), 1500);
    } catch (error) {
      console.error(error);
      setMessage({ type: "error", text: "Lỗi kết nối máy chủ." });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white space-y-4">
       <Loader2 className="animate-spin text-black" size={40} />
       <p className="text-[10px] font-black uppercase tracking-widest italic">Đang tải dữ liệu...</p>
    </div>
  );

  return (
    <div className="bg-white min-h-screen py-24 px-6 lg:px-12">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="mb-16 flex items-center justify-between">
           <button onClick={() => router.back()} className="flex items-center text-[10px] font-black uppercase tracking-widest hover:opacity-50 transition">
              <ArrowLeft size={16} className="mr-2" /> Quay lại
           </button>
           <h1 className="text-3xl font-black uppercase tracking-tighter italic">CHỈNH SỬA HỒ SƠ</h1>
           <div className="w-20"></div> {/* Spacer */}
        </div>

        {message.text && (
          <div className={`mb-10 p-6 text-[10px] font-black uppercase tracking-widest text-center border ${message.type === 'success' ? 'bg-green-50 border-green-100 text-green-600' : 'bg-red-50 border-red-100 text-red-600'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-16">
           
           {/* Avatar Section */}
           <div className="flex flex-col items-center space-y-8">
              <div className="relative group">
                 <div className="w-48 h-48 rounded-full overflow-hidden border-4 border-gray-50 shadow-2xl relative">
                    <img
                      src={previewUrl || (user.avatarUrl ? formatImageUrl(user.avatarUrl) : `https://ui-avatars.com/api/?name=${user.fullName || 'User'}&background=000&color=fff&size=200`)}
                      alt="Avatar Preview"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                       <Camera className="text-white" size={32} />
                       <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                    </label>
                 </div>
                 <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-black text-white px-6 py-2 rounded-full text-[8px] font-black uppercase tracking-widest whitespace-nowrap shadow-xl">
                    Thay đổi ảnh đại diện
                 </div>
              </div>
              <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest text-center max-w-[200px] leading-relaxed">
                 Định dạng hỗ trợ: JPG, PNG, WEBP. Tối đa 2MB.
              </p>
           </div>

           {/* Form Fields */}
           <div className="lg:col-span-2 space-y-10">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-3">
                    <label className="flex items-center text-[10px] font-black uppercase tracking-widest text-gray-400">
                       <User size={12} className="mr-2" /> Họ và tên
                    </label>
                    <input
                      type="text"
                      value={user.fullName}
                      onChange={(e) => setUser({ ...user, fullName: e.target.value })}
                      placeholder="Nhập họ tên đầy đủ"
                      className="w-full bg-gray-50 border-b-2 border-gray-100 focus:border-black py-4 px-0 text-sm font-bold outline-none transition-all"
                      required
                    />
                 </div>

                 <div className="space-y-3">
                    <label className="flex items-center text-[10px] font-black uppercase tracking-widest text-gray-400">
                       <Mail size={12} className="mr-2" /> Email liên hệ
                    </label>
                    <input
                      type="email"
                      value={user.email}
                      onChange={(e) => setUser({ ...user, email: e.target.value })}
                      placeholder="email@example.com"
                      className="w-full bg-gray-50 border-b-2 border-gray-100 focus:border-black py-4 px-0 text-sm font-bold outline-none transition-all"
                      required
                    />
                 </div>

                 <div className="space-y-3">
                    <label className="flex items-center text-[10px] font-black uppercase tracking-widest text-gray-400">
                       <Phone size={12} className="mr-2" /> Số điện thoại
                    </label>
                    <input
                      type="tel"
                      value={user.phoneNumber}
                      onChange={(e) => setUser({ ...user, phoneNumber: e.target.value })}
                      placeholder="09xx xxx xxx"
                      className="w-full bg-gray-50 border-b-2 border-gray-100 focus:border-black py-4 px-0 text-sm font-bold outline-none transition-all"
                    />
                 </div>

                 <div className="space-y-3">
                    <label className="flex items-center text-[10px] font-black uppercase tracking-widest text-gray-400">
                       <Calendar size={12} className="mr-2" /> Ngày sinh
                    </label>
                    <input
                      type="date"
                      value={user.birthday}
                      onChange={(e) => setUser({ ...user, birthday: e.target.value })}
                      className="w-full bg-gray-50 border-b-2 border-gray-100 focus:border-black py-4 px-0 text-sm font-bold outline-none transition-all"
                    />
                 </div>

                 <div className="space-y-3">
                    <label className="flex items-center text-[10px] font-black uppercase tracking-widest text-gray-400">
                       <Heart size={12} className="mr-2" /> Giới tính
                    </label>
                    <div className="flex space-x-6 py-4">
                       {['Nam', 'Nữ', 'Khác'].map(g => (
                          <label key={g} className="flex items-center space-x-2 cursor-pointer group">
                             <input 
                               type="radio" 
                               name="gender" 
                               value={g} 
                               checked={user.gender === g}
                               onChange={(e) => setUser({ ...user, gender: e.target.value })}
                               className="accent-black"
                             />
                             <span className="text-[10px] font-black uppercase tracking-widest group-hover:text-red-600 transition-colors">{g}</span>
                          </label>
                       ))}
                    </div>
                 </div>
              </div>

              <div className="space-y-3">
                 <label className="flex items-center text-[10px] font-black uppercase tracking-widest text-gray-400">
                    <MapPin size={12} className="mr-2" /> Địa chỉ giao hàng
                 </label>
                 <textarea
                   value={user.address}
                   onChange={(e) => setUser({ ...user, address: e.target.value })}
                   placeholder="Nhập địa chỉ nhận hàng chi tiết..."
                   rows="3"
                   className="w-full bg-gray-50 border-b-2 border-gray-100 focus:border-black py-4 px-0 text-sm font-bold outline-none transition-all resize-none"
                 ></textarea>
              </div>

              <div className="pt-10">
                 <button 
                   type="submit" 
                   disabled={submitting}
                   className="w-full bg-black text-white py-6 rounded-full text-[10px] font-black uppercase tracking-[0.4em] flex items-center justify-center hover:bg-red-600 hover:scale-105 transition-all duration-500 shadow-2xl disabled:opacity-50"
                 >
                    {submitting ? (
                      <> <Loader2 size={16} className="animate-spin mr-3" /> ĐANG LƯU HỒ SƠ... </>
                    ) : (
                      <> <Save size={16} className="mr-3" /> LƯU THAY ĐỔI </>
                    )}
                 </button>
              </div>

           </div>
        </form>
      </div>
    </div>
  );
}
