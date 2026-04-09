"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { 
  CreditCard, Smartphone, CheckCircle, ArrowLeft, 
  ShieldCheck, HelpCircle, Lock, Smartphone as PhoneIcon
} from "lucide-react";
import config from "@/utils/config";

function VNPayMockContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const amount = searchParams.get("amount") || "0";
  const orderId = searchParams.get("orderId") || "N/A";

  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15 * 60);

  useEffect(() => {
    setIsMounted(true);
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handlePaymentSubmit = async () => {
    setIsProcessing(true);
    try {
      // 1. Simulate API call to backend to update order status
      const res = await fetch(`${config.API_BASE_URL}/Orders/${orderId}/payment-status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
           id: parseInt(orderId),
           paymentStatus: "Paid",
           status: "Confirmed" 
        })
      });

      // 2. Network delay simulation
      setTimeout(() => {
        router.push(`/payment-return?vnp_ResponseCode=00&amount=${amount}&orderId=${orderId}`);
      }, 2000);
    } catch (err) {
      console.error("❌ Lỗi cập nhật thanh toán:", err);
      setTimeout(() => {
        router.push(`/payment-return?vnp_ResponseCode=01&amount=${amount}&orderId=${orderId}`);
      }, 2000);
    }
  };

  const handleCancel = () => {
    router.push(`/payment-return?vnp_ResponseCode=24&amount=${amount}&orderId=${orderId}`);
  };

  if (!isMounted) return null;

  const formattedAmount = Number(amount).toLocaleString("vi-VN") + " VND";
  const minutes = Math.floor(timeLeft / 60).toString().padStart(2, '0');
  const seconds = (timeLeft % 60).toString().padStart(2, '0');

  return (
    <div className="min-h-screen bg-[#f0f2f5] flex items-center justify-center p-4 selection:bg-[#005baa] selection:text-white">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl flex flex-col md:flex-row overflow-hidden border border-gray-100">
        
        {/* Left Info Panel */}
        <div className="w-full md:w-[35%] bg-[#005baa] text-white p-10 flex flex-col">
          <div className="flex items-center space-x-3 mb-16">
            <div className="bg-white p-2 rounded-lg">
               <img src="https://vnpay.vn/s1/statics.vnpay.vn/2023/6/0oxhzjmxbksr1686814746087.png" className="h-6" />
            </div>
            <span className="font-black tracking-tighter text-2xl italic">VNPAY</span>
          </div>

          <div className="space-y-10 flex-grow">
             <div className="space-y-1">
                <p className="text-[10px] font-black uppercase tracking-widest text-blue-200">ĐƠN VỊ CHẤP NHẬN THANH TOÁN</p>
                <p className="text-lg font-black uppercase italic">TRAPSTAR ® STUDIO</p>
             </div>
             
             <div className="space-y-1">
                <p className="text-[10px] font-black uppercase tracking-widest text-blue-200">SỐ TIỀN THANH TOÁN</p>
                <p className="text-4xl font-black italic tracking-tighter text-yellow-400">{formattedAmount}</p>
             </div>

             <div className="space-y-1">
                <p className="text-[10px] font-black uppercase tracking-widest text-blue-200">MÃ ĐƠN HÀNG</p>
                <p className="font-mono text-sm bg-black/20 p-4 rounded-lg break-all">ORDER_{orderId}</p>
             </div>
          </div>

          <div className="mt-16 pt-8 border-t border-white/10 space-y-4">
             <div className="flex items-center space-x-2 text-[10px] font-black text-blue-200">
                <ShieldCheck size={14} /> <span>THANH TOÁN AN TOÀN 256-BIT SSL</span>
             </div>
             <button onClick={handleCancel} className="text-xs font-black uppercase tracking-widest text-blue-100 hover:text-red-400 transition flex items-center">
                <ArrowLeft size={14} className="mr-2" /> HỦY GIAO DỊCH
             </button>
          </div>
        </div>

        {/* Right Content */}
        <div className="w-full md:w-[65%] p-10 md:p-16 flex flex-col">
          
          <div className="flex items-center justify-between mb-12">
             <h2 className="text-xl font-black uppercase tracking-tighter italic text-[#005baa]">CỔNG THANH TOÁN QUỐC TẾ</h2>
             <div className="flex items-center space-x-4">
                <HelpCircle size={20} className="text-gray-300" />
                <div className="h-8 w-px bg-gray-100"></div>
                <img src="https://vnpay.vn/wp-content/uploads/2020/07/Logo-VNPAYQR-update.png" className="h-6 grayscale" />
             </div>
          </div>

          {step === 1 && (
            <div className="animate-up">
               <h3 className="text-sm font-black uppercase tracking-widest text-gray-500 mb-8">Vui lòng chọn phương thức thanh toán:</h3>
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  
                  <button onClick={() => setStep(2)} className="group border-2 border-gray-100 hover:border-[#005baa] p-8 flex flex-col items-center justify-center gap-6 transition-all duration-500 hover:shadow-2xl hover:-translate-y-1">
                     <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center group-hover:bg-[#005baa] group-hover:text-white transition-colors duration-500 text-[#005baa]">
                        <Smartphone size={32} />
                     </div>
                     <div className="text-center">
                        <p className="font-black text-xs uppercase tracking-widest">ỨNG DỤNG DI ĐỘNG</p>
                        <p className="text-[9px] font-bold text-gray-400 mt-1 uppercase">QUÉT MÃ QR-PAY</p>
                     </div>
                  </button>

                  <button onClick={() => setStep(3)} className="group border-2 border-gray-100 hover:border-[#005baa] p-8 flex flex-col items-center justify-center gap-6 transition-all duration-500 hover:shadow-2xl hover:-translate-y-1">
                     <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center group-hover:bg-[#005baa] group-hover:text-white transition-colors duration-500 text-[#005baa]">
                        <CreditCard size={32} />
                     </div>
                     <div className="text-center">
                        <p className="font-black text-xs uppercase tracking-widest">THẺ ATM / TÀI KHOẢN</p>
                        <p className="text-[9px] font-bold text-gray-400 mt-1 uppercase">NGÂN HÀNG NỘI ĐỊA</p>
                     </div>
                  </button>
               </div>
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col items-center justify-center py-6 animate-fade-in text-center space-y-8">
               <div className="space-y-2">
                  <h3 className="text-xl font-black italic tracking-tighter uppercase text-[#005baa]">QUÉT MÃ ĐỂ THANH TOÁN</h3>
                  <div className="flex items-center justify-center space-x-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
                     <span>Hết hạn sau:</span>
                     <span className={`px-3 py-1 bg-gray-100 rounded-full ${timeLeft < 60 ? 'text-red-600 animate-pulse' : 'text-[#005baa]'}`}>{minutes}:{seconds}</span>
                  </div>
               </div>
               
               <div className={`p-8 bg-white border-2 border-gray-100 rounded-3xl shadow-2xl relative group ${timeLeft === 0 ? 'opacity-30 grayscale' : ''}`}>
                  <QRCodeSVG value={`vnpay_order_${orderId}`} size={240} level="H" />
                  <div className="absolute inset-0 flex items-center justify-center">
                     <div className="bg-white p-2 rounded-full shadow-lg">
                        <img src="https://vnpay.vn/s1/statics.vnpay.vn/2023/6/0oxhzjmxbksr1686814746087.png" className="w-8 h-8 object-contain" />
                     </div>
                  </div>
                  <div className="absolute -bottom-4 -right-4 bg-[#005baa] text-white p-3 rounded-xl shadow-xl animate-bounce">
                     <PhoneIcon size={20} />
                  </div>
               </div>

               <div className="w-full flex flex-col sm:flex-row gap-4 pt-10">
                  <button onClick={() => setStep(1)} className="btn-secondary w-full !py-4 text-[10px]">ĐỔI PHƯƠNG THỨC</button>
                  <button 
                    onClick={handlePaymentSubmit}
                    disabled={isProcessing || timeLeft === 0}
                    className="btn-primary !bg-[#005baa] !border-[#005baa] w-full !py-4 text-[10px] shadow-xl"
                  >
                    {isProcessing ? "ĐANG XÁC THỰC..." : "XÁC NHẬN ĐÃ QUÉT"}
                  </button>
               </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-fade-in space-y-10">
               <div className="flex items-center space-x-4 border-b border-gray-100 pb-6">
                  <button onClick={() => setStep(1)} className="p-2 hover:bg-gray-50 rounded-full transition-colors"><ArrowLeft size={20} /></button>
                  <h3 className="text-sm font-black uppercase tracking-widest text-[#005baa]">THẺ ATM / TÀI KHOẢN NỘI ĐỊA</h3>
               </div>
               
               <div className="space-y-6 bg-gray-50/50 p-10 rounded-2xl border border-gray-100 shadow-inner">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-[0.3em] text-gray-400">SỐ THẺ (NCB TEST)</label>
                    <div className="relative">
                       <input type="text" readOnly value="9704 1985 2619 1432 198" className="input-field !text-lg !font-mono !tracking-[0.2em] !bg-white" />
                       <Lock size={16} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-300" />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-8">
                     <div className="space-y-2">
                       <label className="text-[9px] font-black uppercase tracking-[0.3em] text-gray-400">TÊN CHỦ THẺ</label>
                       <input type="text" readOnly value="NGUYEN VAN A" className="input-field !bg-white !font-black uppercase" />
                     </div>
                     <div className="space-y-2">
                       <label className="text-[9px] font-black uppercase tracking-[0.3em] text-gray-400">NGÀY PHÁT HÀNH</label>
                       <input type="text" readOnly value="07/15" className="input-field !bg-white !font-black uppercase" />
                     </div>
                  </div>
               </div>

               <div className="pt-10 flex flex-col items-center space-y-6">
                  <button 
                   onClick={handlePaymentSubmit}
                   disabled={isProcessing}
                   className="btn-primary !bg-[#005baa] !border-[#005baa] w-full max-w-md !py-6 text-xs shadow-2xl"
                  >
                    {isProcessing ? "ĐANG XỬ LÝ GIAO DỊCH..." : `THANH TOÁN ${formattedAmount}`}
                  </button>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 italic">
                     BẰNG CÁCH XÁC NHẬN, BẠN ĐỒNG Ý VỚI CÁC ĐIỀU KHOẢN CỦA VNPAY
                  </p>
               </div>
            </div>
          )}

          <div className="mt-auto pt-20 flex items-center justify-between opacity-30 grayscale text-[8px] font-black uppercase tracking-widest">
             <div className="flex items-center space-x-2"><Lock size={12}/> <span>Dữ liệu được mã hóa</span></div>
             <p>VNPAY © 2024 - Cổng thanh toán quốc gia</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function VNPayMockPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-black uppercase tracking-widest text-gray-400 animate-pulse">Initializing VNPAY Secure Gateway...</div>}>
      <VNPayMockContent />
    </Suspense>
  );
}
