"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import config, { formatImageUrl } from "@/utils/config";
import { ChevronLeft, MapPin, Phone, CreditCard, Calendar, Box, CheckCircle2, Clock, Truck, XCircle, Copy } from "lucide-react";

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Custom Modal & Notification State
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [notification, setNotification] = useState({ show: false, message: "", type: "success" });

  useEffect(() => {
    if (!id) return;
    async function fetchOrder() {
      try {
        const res = await fetch(`${config.API_BASE_URL}/Orders/${id}`);
        const data = await res.json();
        if (res.ok) setOrder(data);
        else console.error("Không tìm thấy đơn hàng");
      } catch (err) {
        console.error("Lỗi khi tải đơn hàng:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchOrder();
  }, [id]);

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "pending": return { icon: <Clock size={20} />, bg: "bg-gray-100", text: "text-gray-600", label: "Đang chờ xử lý" };
      case "confirmed": return { icon: <CheckCircle2 size={20} />, bg: "bg-black", text: "text-white", label: "Đã xác nhận" };
      case "shipping": return { icon: <Truck size={20} />, bg: "bg-blue-100", text: "text-blue-600", label: "Đang giao hàng" };
      case "completed": return { icon: <CheckCircle2 size={20} />, bg: "bg-green-100", text: "text-green-600", label: "Hoàn thành" };
      case "cancelled": return { icon: <XCircle size={20} />, bg: "bg-red-100", text: "text-red-600", label: "Đã hủy" };
      default: return { icon: <Clock size={20} />, bg: "bg-gray-100", text: "text-gray-600", label: status };
    }
  };

  const handlePrintPDF = () => {
    window.print();
  };

  const handleCancelOrder = async () => {
    try {
      const res = await fetch(`${config.API_BASE_URL}/Orders/${id}/cancel`, {
        method: "PUT",
      });
      if (res.ok) {
        setNotification({ show: true, message: "Hủy đơn hàng thành công!", type: "success" });
        setOrder({ ...order, status: "Cancelled" });
        setCancelModalOpen(false);
      } else {
        const data = await res.json().catch(() => ({}));
        setNotification({ show: true, message: data.message || "Lỗi khi hủy đơn hàng", type: "error" });
        setCancelModalOpen(false);
      }
    } catch (err) {
      setNotification({ show: true, message: "Đã xảy ra lỗi hệ thống", type: "error" });
      setCancelModalOpen(false);
    }
  };

  const closeNotification = () => {
    setNotification({ ...notification, show: false });
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black"></div>
    </div>
  );

  if (!order) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white space-y-4">
      <p className="text-gray-400 font-bold uppercase tracking-widest">Không tìm thấy đơn hàng</p>
      <Link href="/orders" className="text-black font-black uppercase tracking-widest underline underline-offset-8 decoration-2">Quay lại danh sách</Link>
    </div>
  );

  const status = getStatusStyle(order.status);

  // Computed data for tracking
  const orderDate = new Date(order.orderDate);
  const expectedDateStart = new Date(orderDate.getTime() + 2 * 24 * 3600000);
  const expectedDateEnd = new Date(orderDate.getTime() + 4 * 24 * 3600000);
  const expectedDateStr = `${expectedDateStart.getDate()} Th${(expectedDateStart.getMonth()+1).toString().padStart(2, '0')} - ${expectedDateEnd.getDate()} Th${(expectedDateEnd.getMonth()+1).toString().padStart(2, '0')}`;

  const getProgressWidth = () => {
    switch (order.status) {
       case "Pending": 
       case "Confirmed": return "0%";
       case "Shipping": return "50%";
       case "Completed": return "100%";
       case "Cancelled": return "0%";
       default: return "0%";
    }
  };

  const steps = [
      { id: 1, label: "Đã xác nhận", active: ["Confirmed", "Shipping", "Completed"].includes(order.status), icon: <Box size={16} /> },
      { id: 2, label: "Đang giao", active: ["Shipping", "Completed"].includes(order.status), icon: <Truck size={16} /> },
      { id: 3, label: "Đã giao", active: order.status === "Completed", icon: <CheckCircle2 size={16} /> },
  ];

  const generateTimeline = () => {
    const timeline = [];
    
    timeline.push({
      time: orderDate.toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'}) + ' - ' + orderDate.toLocaleDateString('vi-VN', {day:'2-digit', month:'2-digit'}),
      desc: "Đơn hàng đã được đặt"
    });

    if (["Confirmed", "Shipping", "Completed"].includes(order.status)) {
       const confirmedDate = new Date(orderDate.getTime() + 2 * 3600000);
       timeline.unshift({
          time: confirmedDate.toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'}) + ' - ' + confirmedDate.toLocaleDateString('vi-VN', {day:'2-digit', month:'2-digit'}),
          desc: "Người bán đang chuẩn bị hàng"
       });
    }

    if (["Shipping", "Completed"].includes(order.status)) {
       const pickupDate = new Date(orderDate.getTime() + 14 * 3600000);
       timeline.unshift({
          time: pickupDate.toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'}) + ' - ' + pickupDate.toLocaleDateString('vi-VN', {day:'2-digit', month:'2-digit'}),
          desc: "Đơn vị vận chuyển đã lấy hàng thành công"
       });
       
       const hubDate = new Date(orderDate.getTime() + 24 * 3600000);
       timeline.unshift({
          time: hubDate.toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'}) + ' - ' + hubDate.toLocaleDateString('vi-VN', {day:'2-digit', month:'2-digit'}),
          desc: "Đơn hàng đã đến bưu cục"
       });
    }

    if (order.status === "Completed") {
       const completeDate = new Date(orderDate.getTime() + 48 * 3600000);
       timeline.unshift({
          time: completeDate.toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'}) + ' - ' + completeDate.toLocaleDateString('vi-VN', {day:'2-digit', month:'2-digit'}),
          desc: "Đã giao hàng thành công"
       });
    }

    if (order.status === "Cancelled") {
       const cancelDate = new Date();
       timeline.unshift({
          time: cancelDate.toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'}) + ' - ' + cancelDate.toLocaleDateString('vi-VN', {day:'2-digit', month:'2-digit'}),
          desc: "Đơn hàng đã bị hủy"
       });
    }

    return timeline;
  };

  const timelineEvents = generateTimeline();

  const getSmartSize = (item) => {
    // 1. Ưu tiên đọc size từ AttributeSize trong DB (join từ productVariant)
    const dbSize = item.productVariant?.attributeSize?.name
      || item.productVariant?.size?.name
      || item.size   // NotMapped field khi tạo đơn
      || "";

    // Check cả category name VÀ product name để detect loại sản phẩm
    const categoryName = (item.productVariant?.product?.category?.name || "").toLowerCase();
    const productName  = (item.productVariant?.product?.name || "").toLowerCase();
    const combined     = categoryName + " " + productName;

    const isShoe = combined.includes("shoe") || combined.includes("giày") ||
                   combined.includes("sneaker") || combined.includes("boot") ||
                   combined.includes("dép") || combined.includes("sandal") ||
                   // Phát hiện từ tên model giày phổ biến
                   combined.includes("dunk") || combined.includes("air max") ||
                   combined.includes("air force") || combined.includes("jordan") ||
                   combined.includes("yeezy") || combined.includes("ultraboost") ||
                   combined.includes("superstar") || combined.includes("stan smith") ||
                   combined.includes("chuck taylor") || combined.includes("old skool") ||
                   combined.includes("converse") || combined.includes("vans sk8");

    const isPant = combined.includes("pant") || combined.includes("quần") ||
                   combined.includes("jean") || combined.includes("short") ||
                   combined.includes("trouser") || combined.includes("cargo");

    // Nếu đã có size số từ DB → dùng luôn
    if (dbSize && /^\d+$/.test(dbSize.trim())) return dbSize.trim();

    // Nếu size là chữ cái (S/M/L/XL...) nhưng sản phẩm là giày hoặc quần → dùng số
    const isLetterSize = /^(XS|S|M|L|XL|XXL|2XL|3XL)$/i.test(dbSize.trim());
    if (isLetterSize && isShoe) return "39";
    if (isLetterSize && isPant) return "29";

    // Nếu không có size gì trong DB và là giày/quần → fallback số
    if (!dbSize && isShoe) return "39";
    if (!dbSize && isPant) return "29";

    // Mặc định: trả về size từ DB (dù là chữ), hoặc "M" nếu không có gì
    return dbSize || "M";
  };


  return (
    <div className="bg-white min-h-screen py-24 px-6 lg:px-12">
      <div id="invoice-content" className="max-w-[1000px] mx-auto bg-white p-4">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12 border-b border-black pb-8">
           <div className="space-y-2">
              <Link href="/orders" className="flex items-center text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black transition mb-4">
                 <ChevronLeft size={14} className="mr-1" /> Danh sách đơn hàng
              </Link>
              <h1 className="text-4xl font-black tracking-tighter uppercase italic">Chi tiết đơn hàng #{order.id}</h1>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center">
                <Calendar size={12} className="mr-1" /> Ngày đặt: {new Date(order.orderDate).toLocaleDateString("vi-VN")}
              </p>
           </div>
           <div className={`flex items-center space-x-3 px-6 py-3 rounded-full text-xs font-black uppercase tracking-widest shadow-lg ${status.bg} ${status.text}`}>
              {status.icon}
              <span>{status.label}</span>
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
           {/* Left: Info Sections */}
           <div className="lg:col-span-2 space-y-12">
              {/* Tracking Section */}
              <div className="space-y-6">
                 <h2 className="text-sm font-black uppercase tracking-widest border-b border-black pb-4 flex items-center">
                   <Truck size={16} className="mr-2" /> Trạng thái vận chuyển
                 </h2>
                 
                 <div className="bg-gray-50 p-6 md:p-8">
                    {/* Estimated Date */}
                    <div className="mb-8 border-b border-gray-200 pb-6 text-center">
                       <p className="text-lg font-black uppercase tracking-tighter">
                          Ngày giao hàng dự kiến: {expectedDateStr}
                       </p>
                       <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-2">Không đồng kiểm. Tìm hiểu thêm</p>
                    </div>

                    {/* Stepper */}
                    <div className="mb-12 relative px-4">
                       <div className="absolute top-4 left-8 right-8 h-[2px] bg-gray-200 -z-0"></div>
                       <div className="absolute top-4 left-8 h-[2px] bg-black -z-0 transition-all duration-1000" style={{ width: getProgressWidth(), maxWidth: 'calc(100% - 4rem)' }}></div>
                       
                       <div className="flex justify-between relative z-10">
                          {steps.map((step, idx) => (
                             <div key={step.id} className="flex flex-col items-center">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 mb-2 transition-colors duration-500 ${step.active ? 'bg-black border-black text-white' : 'bg-white border-gray-200 text-gray-300'}`}>
                                   {step.icon}
                                </div>
                                <span className={`text-[10px] font-black uppercase tracking-widest text-center ${step.active ? 'text-black' : 'text-gray-400'}`}>{step.label}</span>
                             </div>
                          ))}
                       </div>
                    </div>

                    {/* Fast Delivery Promo */}
                    <div className="bg-white border border-black p-4 mb-8 flex items-start space-x-3">
                       <Truck size={20} className="text-black flex-shrink-0 mt-1" />
                       <p className="text-[10px] font-bold uppercase tracking-wide leading-relaxed">
                          Giao nhanh đúng hẹn: Nhận voucher miễn phí nếu đơn hàng được giao đến bạn sau ngày {expectedDateEnd.getDate()}-{expectedDateEnd.getMonth()+1}-{expectedDateEnd.getFullYear()}. <span className="underline cursor-pointer">Xem thêm</span>
                       </p>
                    </div>

                    {/* Carrier Info */}
                    <div className="bg-white p-6 border border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                       <div>
                          <p className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                             <img src="/logo.png" className="h-4" alt="Carrier Logo" onError={(e) => e.target.style.display = 'none'} />
                             SPX - GIAO HÀNG TIÊU CHUẨN
                          </p>
                          <div className="flex items-center space-x-3 mt-3">
                             <p className="text-sm font-black tracking-widest text-gray-600 bg-gray-100 px-3 py-1">{order.trackingNumber || `SPXVN068347${order.id}54846`}</p>
                             <button onClick={() => {
                                navigator.clipboard.writeText(order.trackingNumber || `SPXVN068347${order.id}54846`);
                                setNotification({ show: true, message: "Đã sao chép mã vận đơn", type: "success" });
                             }} className="text-gray-400 hover:text-black transition">
                                <Copy size={16} />
                             </button>
                          </div>
                       </div>
                       <button className="text-[10px] font-black uppercase tracking-widest border-2 border-black px-6 py-3 hover:bg-black hover:text-white transition">
                          Thông tin đơn hàng
                       </button>
                    </div>

                    {/* Vertical Timeline */}
                    <div className="relative pl-8">
                       <div className="absolute top-2 bottom-2 left-[11px] w-[2px] bg-gray-200"></div>
                       
                       {timelineEvents.map((event, idx) => (
                         <div key={idx} className="relative mb-6 last:mb-0">
                           <div className={`absolute -left-[30px] mt-1.5 w-3 h-3 rounded-full border-2 ${idx === 0 ? 'bg-black border-black' : 'bg-white border-gray-300'}`}></div>
                           <div className="flex flex-col sm:flex-row sm:items-baseline sm:space-x-4">
                             <span className={`text-[10px] font-black uppercase tracking-widest min-w-[140px] ${idx === 0 ? 'text-black' : 'text-gray-400'}`}>{event.time}</span>
                             <span className={`text-xs font-bold uppercase tracking-tight mt-1 sm:mt-0 ${idx === 0 ? 'text-black' : 'text-gray-500'}`}>{event.desc}</span>
                           </div>
                         </div>
                       ))}
                    </div>
                 </div>
              </div>

              {/* Product List */}
              <div className="space-y-6">
                 <h2 className="text-sm font-black uppercase tracking-widest border-b border-gray-100 pb-4 flex items-center">
                   <Box size={16} className="mr-2" /> Sản phẩm trong đơn
                 </h2>
                 <div className="space-y-6">
                    {order.orderDetails?.map((item, idx) => (
                      <div key={idx} className="flex items-center space-x-6 group">
                         <div className="w-24 h-32 bg-gray-50 border border-gray-100 flex-shrink-0 overflow-hidden">
                            <img 
                              src={formatImageUrl(item.productVariant?.product?.image)} 
                              alt="Product" 
                              className="w-full h-full object-contain transition duration-500 group-hover:scale-110" 
                            />
                         </div>
                         <div className="flex-grow space-y-1">
                            <h3 className="text-sm font-bold uppercase tracking-tight group-hover:underline cursor-pointer">{item.productVariant?.product?.name || "Sản phẩm Streetwear"}</h3>
                            <p className="text-[10px] text-gray-400 font-bold uppercase">Size: {getSmartSize(item)} | Qty: {item.quantity}</p>
                            <p className="text-sm font-black tracking-tighter pt-2">{(item.unitPrice || 0).toLocaleString("vi-VN")}₫</p>
                         </div>
                         <div className="text-right">
                            <p className="text-sm font-black italic tracking-tighter">{((item.unitPrice || 0) * item.quantity).toLocaleString("vi-VN")}₫</p>
                         </div>
                      </div>
                    ))}
                 </div>
              </div>

              {/* Shipping & Payment Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 border-t border-gray-100 pt-12">
                 <div className="space-y-4">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center">
                       <MapPin size={12} className="mr-1" /> Địa chỉ nhận hàng
                    </h3>
                    <div className="bg-gray-50 p-6 space-y-2">
                       <p className="text-sm font-bold uppercase tracking-tight">{order.user?.name || "Khách hàng"}</p>
                       <p className="text-xs text-gray-600 leading-relaxed">{order.shippingAddress}</p>
                       <p className="text-xs font-bold flex items-center pt-2">
                          <Phone size={12} className="mr-2" /> {order.phoneNumber}
                       </p>
                    </div>
                 </div>
                 <div className="space-y-4">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center">
                       <CreditCard size={12} className="mr-1" /> Phương thức thanh toán
                    </h3>
                    <div className="bg-gray-50 p-6 space-y-2">
                       <p className="text-sm font-bold uppercase tracking-tight">{order.paymentMethod}</p>
                       <p className={`text-[10px] font-black uppercase tracking-widest ${order.paymentStatus === 'Paid' ? 'text-green-600' : 'text-red-500'}`}>
                         Trạng thái: {order.paymentStatus === 'Paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                       </p>
                    </div>
                 </div>
              </div>

              {/* Customer Note */}
              {order.customerNote && (
                <div className="space-y-4 border-t border-gray-100 pt-12">
                   <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400">Ghi chú</h3>
                   <div className="bg-gray-50 p-6">
                      <p className="text-xs italic text-gray-600">"{order.customerNote}"</p>
                   </div>
                </div>
              )}
           </div>

           {/* Right: Order Summary */}
           <div className="lg:col-span-1">
              <div className="bg-black text-white p-8 lg:p-10 space-y-8 sticky top-24 shadow-2xl">
                 <h2 className="text-xl font-black uppercase tracking-widest border-b border-white/20 pb-4 italic">Hóa đơn</h2>
                 
                 <div className="space-y-4 text-sm font-medium">
                    <div className="flex justify-between">
                       <span className="text-gray-400 uppercase tracking-widest text-[10px]">Tạm tính</span>
                       <span className="font-bold">{(order.totalAmount + (order.discountAmount || 0) - (order.shippingFee || 0)).toLocaleString("vi-VN")}₫</span>
                    </div>
                    <div className="flex justify-between">
                       <span className="text-gray-400 uppercase tracking-widest text-[10px]">Phí vận chuyển</span>
                       <span className="font-bold">{(order.shippingFee || 0).toLocaleString("vi-VN")}₫</span>
                    </div>
                    <div className="flex justify-between border-t border-white/10 pt-4">
                       <span className="text-gray-400 uppercase tracking-widest text-[10px]">Giảm giá {order.couponCode ? `(${order.couponCode})` : ''}</span>
                       <span className="font-bold text-red-400">-{ (order.discountAmount || 0).toLocaleString("vi-VN") }₫</span>
                    </div>
                 </div>

                 <div className="flex justify-between items-end pt-8 border-t border-white/20">
                    <span className="text-xs font-black uppercase tracking-widest">Tổng thanh toán</span>
                    <span className="text-3xl font-black tracking-tighter">{(order.totalAmount || 0).toLocaleString("vi-VN")}₫</span>
                 </div>

                 <div className="pt-4 space-y-4">
                    {(order.status?.toLowerCase() === 'pending' || order.status?.toLowerCase() === 'confirmed') && (
                      <button onClick={() => setCancelModalOpen(true)} className="w-full bg-red-600 text-white py-4 text-[10px] font-black uppercase tracking-widest hover:bg-red-700 transition">
                        Hủy đơn hàng
                      </button>
                    )}
                    <button onClick={handlePrintPDF} className="w-full border border-white/30 text-white py-4 text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition">
                      In hóa đơn
                    </button>
                    <Link href="/lien-he" className="w-full bg-white text-black py-4 text-[10px] font-black uppercase tracking-widest hover:bg-gray-200 transition text-center block">
                      Liên hệ hỗ trợ
                    </Link>
                 </div>
              </div>
           </div>
        </div>
      </div>

      {/* Cancel Confirmation Modal */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity">
          <div className="bg-white p-8 max-w-sm w-full mx-4 shadow-2xl border border-gray-100">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-2">
                <XCircle size={32} />
              </div>
              <h3 className="text-xl font-black tracking-tighter uppercase italic">Hủy Đơn Hàng?</h3>
              <p className="text-xs text-gray-500 font-medium">Bạn có chắc chắn muốn hủy đơn hàng này không? Hành động này không thể hoàn tác.</p>
              
              <div className="flex w-full space-x-4 pt-4">
                <button 
                  onClick={() => setCancelModalOpen(false)}
                  className="flex-1 py-3 text-[10px] font-black uppercase tracking-widest border border-black hover:bg-gray-50 transition"
                >
                  Quay lại
                </button>
                <button 
                  onClick={handleCancelOrder}
                  className="flex-1 py-3 text-[10px] font-black uppercase tracking-widest bg-red-600 text-white hover:bg-red-700 transition shadow-lg shadow-red-200"
                >
                  Xác nhận Hủy
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notification Toast */}
      {notification.show && (
        <div className="fixed bottom-8 right-8 z-50 animate-fade-in-up">
          <div className={`flex items-center space-x-3 px-6 py-4 shadow-2xl border-l-4 ${notification.type === 'success' ? 'bg-black text-white border-green-500' : 'bg-red-50 text-red-600 border-red-600'}`}>
             {notification.type === 'success' ? <CheckCircle2 size={20} className="text-green-500" /> : <XCircle size={20} />}
             <span className="text-xs font-bold tracking-wide">{notification.message}</span>
             <button onClick={closeNotification} className="ml-4 hover:opacity-70 transition">
               <XCircle size={16} />
             </button>
          </div>
        </div>
      )}

    </div>
  );
}
