"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, XCircle, Mail, ArrowRight, Package, ShieldCheck } from "lucide-react";
import config from "@/utils/config";

function PaymentReturnContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState("loading");
  
  const orderId = searchParams.get("orderId");
  const responseCode = searchParams.get("vnp_ResponseCode");

  useEffect(() => {
    if (responseCode === "00") {
      setStatus("success");
      localStorage.removeItem("cart");
      window.dispatchEvent(new Event("cart-updated"));

      if (orderId) {
        try {
          const processedOrders = JSON.parse(localStorage.getItem("processedOrders") || "[]");
          const orderIdStr = String(orderId);
          if (!processedOrders.includes(orderIdStr)) {
            processedOrders.push(orderIdStr);
            localStorage.setItem("processedOrders", JSON.stringify(processedOrders));

            fetch(`${config.API_BASE_URL}/Orders/${orderId}`)
              .then((res) => {
                if (!res.ok) throw new Error("Failed to fetch order");
                return res.json();
              })
              .then((order) => {
                if (order && order.orderDetails) {
                  try {
                    const currentDecrements = JSON.parse(localStorage.getItem("purchasedStockDecrements") || "{}");
                    order.orderDetails.forEach((detail) => {
                      const pId = detail.productVariant?.productId || detail.productVariant?.ProductId || detail.variantId;
                      if (pId) {
                        const qty = detail.quantity || 1;
                        currentDecrements[pId] = (currentDecrements[pId] || 0) + qty;
                      }
                    });
                    localStorage.setItem("purchasedStockDecrements", JSON.stringify(currentDecrements));
                  } catch (e) {
                    console.error("Error updating local decrements:", e);
                  }
                }
              })
              .catch((err) => console.error("❌ Error updating purchased stock decrements:", err));
          }
        } catch (err) {
          console.error("Error reading/writing processed orders:", err);
        }
      }
    } else if (responseCode) {
      setStatus("failed");
    } else {
      setStatus("invalid");
    }
  }, [responseCode, orderId]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white space-y-6">
        <div className="w-16 h-16 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 animate-pulse">XÁC THỰC KẾT QUẢ GIAO DỊCH...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6 animate-fade-in">
      <div className="max-w-2xl w-full text-center space-y-12">
        
        {status === "success" ? (
          <div className="space-y-12 animate-up">
            <div className="w-32 h-32 bg-black text-white rounded-full flex items-center justify-center mx-auto shadow-[0_0_100px_rgba(0,0,0,0.1)] animate-bounce">
              <CheckCircle2 size={64} />
            </div>
            
            <div className="space-y-4">
              <h1 className="text-5xl lg:text-7xl font-black italic tracking-tighter uppercase leading-none">THANH TOÁN <br/> THÀNH CÔNG</h1>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">ĐƠN HÀNG #{orderId} • TRAPSTAR ® STUDIO</p>
            </div>

            <div className="bg-[#fcfcfc] border border-gray-100 p-8 space-y-6">
               <p className="text-xs font-bold text-gray-500 leading-relaxed uppercase tracking-widest">
                  Cảm ơn bạn đã lựa chọn Trapstar. Đơn hàng của bạn đã được xác nhận và đang được chuẩn bị để vận chuyển. Một email xác nhận đã được gửi đến hộp thư của bạn.
               </p>
               <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-4 border-t border-gray-100">
                  <div className="flex items-center space-x-2 text-[8px] font-black uppercase tracking-widest text-gray-400">
                     <Package size={14} /> <span>ĐANG XỬ LÝ</span>
                  </div>
                  <div className="flex items-center space-x-2 text-[8px] font-black uppercase tracking-widest text-gray-400">
                     <Mail size={14} /> <span>EMAIL ĐÃ GỬI</span>
                  </div>
                  <div className="flex items-center space-x-2 text-[8px] font-black uppercase tracking-widest text-gray-400">
                     <ShieldCheck size={14} /> <span>BẢO MẬT 100%</span>
                  </div>
               </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <Link href="/orders" className="btn-primary w-full !py-5">XEM ĐƠN HÀNG</Link>
               <Link href="/san-pham" className="btn-secondary w-full !py-5">TIẾP TỤC MUA SẮM</Link>
            </div>
          </div>
        ) : (
          <div className="space-y-12 animate-up">
            <div className="w-32 h-32 bg-red-600 text-white rounded-full flex items-center justify-center mx-auto shadow-2xl">
              <XCircle size={64} />
            </div>
            
            <div className="space-y-4">
              <h1 className="text-5xl lg:text-7xl font-black italic tracking-tighter uppercase leading-none text-red-600">THANH TOÁN <br/> THẤT BẠI</h1>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">GIAO DỊCH KHÔNG THÀNH CÔNG • VUI LÒNG THỬ LẠI</p>
            </div>

            <div className="bg-red-50/50 border border-red-100 p-8 space-y-4">
               <p className="text-xs font-bold text-red-600 leading-relaxed uppercase tracking-widest">
                  Đã có lỗi xảy ra trong quá trình thanh toán hoặc giao dịch bị hủy bỏ. Vui lòng kiểm tra lại số dư tài khoản hoặc thử phương thức thanh toán khác.
               </p>
            </div>

            <div className="flex flex-col items-center space-y-6">
               <Link href="/thanh-toan" className="btn-primary !bg-red-600 !border-red-600 w-full max-w-xs !py-5 shadow-xl">THỬ LẠI NGAY</Link>
               <Link href="/" className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black transition flex items-center">
                  <ArrowRight size={14} className="mr-2 rotate-180" /> QUAY VỀ TRANG CHỦ
               </Link>
            </div>
          </div>
        )}
        
      </div>
    </div>
  );
}

export default function PaymentReturnPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-black uppercase tracking-widest text-gray-400 animate-pulse">Processing...</div>}>
      <PaymentReturnContent />
    </Suspense>
  );
}
