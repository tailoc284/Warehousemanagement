"use client";
import { useState } from "react";
import { MapPin, Phone, ChevronRight, Navigation, Clock } from "lucide-react";

const SHOWROOMS = [
  {
    id: 1,
    name: "TRAPSTAR VINCOM CENTER ĐỒNG KHỞI",
    address: "The New Playground, Tầng B1 Vincom Center Đồng Khởi, 72 Lê Thánh Tôn, Phường Bến Nghé, Quận 1, TP.HCM",
    hours: "Giờ hoạt động: Thứ 2 đến Thứ 6 10h00 - 22h00; Thứ 7, Chủ nhật và ngày lễ: 09h30 - 22h00",
    phone: "070 291 9622",
    city: "TP.HCM"
  },
  {
    id: 2,
    name: "TRAPSTAR AEON MALL BÌNH TÂN",
    address: "Tầng 1 TTTM Aeon Mall Bình Tân, số 1 đường số 17A, Phường An Lạc, Quận Bình Tân, TP.HCM",
    hours: "Giờ hoạt động: Thứ 2 đến Thứ 6 10h00 - 22h00; Thứ 7, Chủ nhật và ngày lễ: 09h00 - 22h00",
    phone: "078 585 7786",
    city: "TP.HCM"
  },
  {
    id: 3,
    name: "TRAPSTAR QUẬN 10",
    address: "561 Sư Vạn Hạnh, Phường 13, Quận 10, TP.HCM",
    hours: "Giờ hoạt động từ 9h00 - 22h00 cả chủ nhật và ngày lễ",
    phone: "0775 052 286",
    city: "TP.HCM"
  },
  {
    id: 4,
    name: "TRAPSTAR QUẬN 1 (FLAGSHIP STORE)",
    address: "160 Nguyễn Cư Trinh, Phường Cầu Ông Lãnh, Quận 1, TP.HCM",
    hours: "Giờ hoạt động từ 9h00 - 22h00 cả chủ nhật và ngày lễ",
    phone: "032 602 1104",
    city: "TP.HCM"
  }
];

export default function AboutUsPage() {
  const [selectedCity, setSelectedCity] = useState("Toàn quốc");

  return (
    <div className="bg-white min-h-screen py-16 px-6 lg:px-12">
      <div className="max-w-[1440px] mx-auto">
        <div className="flex flex-col lg:flex-row gap-12">
          
          {/* LEFT: STORE LIST (Image 3 Style) */}
          <div className="lg:w-1/3 space-y-8">
            <div>
               <h1 className="text-xl font-black uppercase tracking-widest border-b border-gray-100 pb-4">TRAPSTAR CÓ 9 SHOWROOM TRÊN CẢ NƯỚC</h1>
               <div className="mt-6 space-y-2">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">CHỌN TỈNH THÀNH PHỐ</p>
                  <div className="relative">
                     <select 
                        value={selectedCity}
                        onChange={(e) => setSelectedCity(e.target.value)}
                        className="w-full border border-gray-200 p-3 text-sm font-medium focus:border-black outline-none appearance-none"
                     >
                        <option>Toàn quốc</option>
                        <option>TP.HCM</option>
                        <option>Hà Nội</option>
                        <option>Đà Nẵng</option>
                     </select>
                     <div className="absolute right-4 top-4 pointer-events-none text-gray-400 text-xs">▼</div>
                  </div>
               </div>
            </div>

            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
               {SHOWROOMS.map(store => (
                 <div key={store.id} className="p-6 border border-gray-100 hover:border-black transition-all cursor-pointer group bg-white shadow-sm hover:shadow-md">
                    <h3 className="text-sm font-black uppercase tracking-tight mb-4 group-hover:text-black transition">{store.name}</h3>
                    <div className="space-y-3 text-xs text-gray-500 leading-relaxed font-medium">
                       <div className="flex items-start">
                          <MapPin size={14} className="mr-2 mt-0.5 flex-shrink-0 text-black" />
                          <span>{store.address}</span>
                       </div>
                       <div className="flex items-start">
                          <Clock size={14} className="mr-2 mt-0.5 flex-shrink-0 text-black" />
                          <span>{store.hours}</span>
                       </div>
                       <div className="flex items-center">
                          <Phone size={14} className="mr-2 flex-shrink-0 text-black" />
                          <span className="font-bold text-black">{store.phone}</span>
                       </div>
                    </div>
                    <div className="mt-6 flex items-center space-x-6">
                       <button className="text-[10px] font-black uppercase tracking-widest flex items-center hover:underline decoration-2 underline-offset-4">
                          <Navigation size={12} className="mr-1" /> Chỉ đường
                       </button>
                    </div>
                 </div>
               ))}
            </div>
          </div>

          {/* RIGHT: MAP (Image 3 Style) */}
          <div className="lg:w-2/3 h-[500px] lg:h-[800px] bg-gray-100 border border-gray-200 relative overflow-hidden">
             {/* Map Mockup - Using iframe for visual effect */}
             <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.458231362085!2d106.701198!3d10.776118!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752f4945d94697%3A0x67341e976865664!2sVincom%20Center%20Dong%20Khoi!5e0!3m2!1sen!2svn!4v1713872000000!5m2!1sen!2svn" 
                className="w-full h-full border-0 grayscale opacity-80"
                allowFullScreen="" 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
             ></iframe>
             
             {/* Floating Info Box on Map (From Screenshot) */}
             <div className="absolute top-10 left-10 bg-white p-4 shadow-2xl max-w-sm hidden md:block border border-gray-100">
                <div className="flex justify-between items-start mb-2">
                   <h4 className="font-bold text-sm">Vincom Center Dong Khoi</h4>
                   <ChevronRight size={16} />
                </div>
                <p className="text-[10px] text-gray-400 mb-2">72 Lê Thánh Tôn, Bến Nghé, Quận 1, Thành phố Hồ Chí Minh, Việt Nam</p>
                <div className="flex items-center text-yellow-500 text-xs mb-4">
                   <span>4.4</span>
                   <div className="flex ml-1">★★★★★</div>
                   <span className="ml-1 text-gray-400">(12.506)</span>
                </div>
                <button className="w-full bg-blue-600 text-white py-2 rounded text-xs font-bold flex items-center justify-center">
                   <Navigation size={14} className="mr-2" /> Chỉ đường
                </button>
             </div>
          </div>

        </div>
      </div>
      
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f1f1f1; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #000; }
      `}</style>
    </div>
  );
}
