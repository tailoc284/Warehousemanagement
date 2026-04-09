"use client";

import { useState, useEffect, useRef } from "react";
import { MessageSquare, X, Send, Bot, User, ShoppingCart, Search, Package, ArrowRight, Loader2, Trash2, ChevronLeft, Plus, Minus, CheckCircle, Image as ImageIcon } from "lucide-react";
import config, { formatImageUrl } from "@/utils/config";
import Image from "next/image";
import Link from "next/link";
import * as signalR from "@microsoft/signalr";

export default function ChatBox() {
  const [isOpen, setIsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(""), 3000);
  };
  const defaultMessage = [{ role: "assistant", content: "Chào bạn! Tôi là Trapstar AI. Tôi có thể giúp bạn tìm sản phẩm, kiểm tra đơn hàng hoặc tư vấn phong cách. Bạn cần giúp gì ạ?" }];
  const [messages, setMessages] = useState(defaultMessage);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("trapstar_chatHistory");
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch (e) {}
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      try {
        // Strip heavy product/image data before persisting; keep only last 20 msgs
        const slim = messages.slice(-20).map(({ role, content }) => ({ role, content }));
        localStorage.setItem("trapstar_chatHistory", JSON.stringify(slim));
      } catch (e) {
        // Quota exceeded – clear old history and retry with just the last message
        try {
          localStorage.removeItem("trapstar_chatHistory");
          const last = messages.slice(-1).map(({ role, content }) => ({ role, content }));
          localStorage.setItem("trapstar_chatHistory", JSON.stringify(last));
        } catch (_) {}
      }
    }
  }, [messages, isLoaded]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  // Chatbot product detail state
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productDetail, setProductDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailSize, setDetailSize] = useState("");
  const [detailColor, setDetailColor] = useState("");
  const [detailQty, setDetailQty] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  // Live Chat state
  const [isLiveChat, setIsLiveChat] = useState(false);
  const [connection, setConnection] = useState(null);
  const [clientId, setClientId] = useState("");
  const [uploadingImg, setUploadingImg] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const fileInputRef = useRef(null);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !connection || !isLiveChat) {
       if (!isLiveChat) showToast("Chức năng gửi ảnh chỉ hỗ trợ trong Live Chat");
       return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setUploadingImg(true);
    try {
      const res = await fetch(`${config.API_BASE_URL}/FileUpload`, {
         method: 'POST',
         body: formData
      });
      if (res.ok) {
         const data = await res.json();
         if (data.url) {
            const userMessage = `[IMAGE] ${data.url}`;
            setMessages(prev => [...prev, { role: "user", content: userMessage }]);
            const user = JSON.parse(localStorage.getItem("user") || "{}");
            const customerName = user.fullName || user.name || user.username || "Khách ẩn danh";
            await connection.invoke("SendMessageToAdmin", clientId, customerName, userMessage);
         }
      }
    } catch (err) {
       console.error("Lỗi upload ảnh", err);
       showToast("Không thể gửi ảnh lúc này.");
    } finally {
       setUploadingImg(false);
       e.target.value = null;
    }
  };

  useEffect(() => {
    // Generate or get clientId
    let id = localStorage.getItem("trapstar_clientId");
    if (!id) {
      id = "client_" + Math.random().toString(36).substr(2, 9);
      localStorage.setItem("trapstar_clientId", id);
    }
    setClientId(id);

    // Setup SignalR
    const newConnection = new signalR.HubConnectionBuilder()
      .withUrl(`${config.API_BASE_URL.replace('/api', '')}/chatHub`, {
        skipNegotiation: true,
        transport: signalR.HttpTransportType.WebSockets
      })
      .withAutomaticReconnect()
      .build();

    setConnection(newConnection);
  }, []);

  useEffect(() => {
    if (connection) {
      connection.start()
        .then(() => {
          connection.on("ReceiveMessageFromAdmin", (id, message, timestamp) => {
            setMessages(prev => [...prev, { role: "admin", content: message, timestamp }]);
            if (!isOpen) {
               showToast("Có tin nhắn mới từ Admin!");
            }
          });
        })
        .catch(e => console.log('Connection failed: ', e));
    }
  }, [connection, isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleViewDetail = async (id, isFlashSale = false, flashDiscount = 0, flashSalePrice = 0) => {
    setSelectedProduct(id);
    setDetailLoading(true);
    setProductDetail(null);
    setAddedToCart(false);
    setDetailQty(1);
    setDetailSize("");
    setDetailColor("");

    try {
      const res = await fetch(`${config.API_BASE_URL}/Products/${id}`);
      if (res.ok) {
        const data = await res.json();
        if (isFlashSale) {
          data.discountPrice = flashSalePrice;
          data.isFlashSale = true;
          data.flashDiscount = flashDiscount;
        }
        setProductDetail(data);
        
        // Auto-select first variant attributes
        if (data.productVariants?.length > 0) {
          const first = data.productVariants[0];
          if (first.attributeSize) setDetailSize(first.attributeSize.name);
          if (first.attributeColor) setDetailColor(first.attributeColor.name);
        }
      }
    } catch (err) {
      console.error("❌ Lỗi lấy chi tiết sản phẩm:", err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!productDetail) return;

    const token = localStorage.getItem("token");
    if (!token) {
      showToast("Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng!");
      setTimeout(() => { window.location.href = "/login"; }, 1500);
      return;
    }

    let variantId = null;
    if (productDetail.productVariants?.length > 0) {
        const variant = productDetail.productVariants.find(v => 
            v.attributeSize?.name === detailSize && 
            (!detailColor || v.attributeColor?.name === detailColor)
        );
        variantId = variant?.id || productDetail.productVariants[0].id;
    }

    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const index = cart.findIndex((item) => item.id === productDetail.id && item.size === detailSize && item.color === detailColor);

    const productData = {
      id: productDetail.id,
      variantId: variantId,
      name: productDetail.name,
      price: productDetail.discountPrice > 0 ? productDetail.discountPrice : productDetail.price,
      image: productDetail.image,
      quantity: detailQty,
      size: detailSize,
      color: detailColor
    };

    if (index !== -1) cart[index].quantity += detailQty;
    else cart.push(productData);

    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("cart-updated"));

    setAddedToCart(true);
    setTimeout(() => {
      setAddedToCart(false);
    }, 2000);
  };

  const handleAddToCartDirect = async (productId) => {
    const token = localStorage.getItem("token");
    if (!token) {
      showToast("Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng!");
      setTimeout(() => { window.location.href = "/login"; }, 1500);
      return;
    }

    try {
      const res = await fetch(`${config.API_BASE_URL}/Products/${productId}`);
      if (res.ok) {
        const data = await res.json();
        let size = "";
        let color = "";
        let variantId = null;
        if (data.productVariants?.length > 0) {
          const first = data.productVariants[0];
          if (first.attributeSize) size = first.attributeSize.name;
          if (first.attributeColor) color = first.attributeColor.name;
          variantId = first.id;
        }

        const cart = JSON.parse(localStorage.getItem("cart") || "[]");
        const index = cart.findIndex((item) => item.id === data.id && item.size === size && item.color === color);

        const productData = {
          id: data.id,
          variantId: variantId,
          name: data.name,
          price: data.discountPrice > 0 ? data.discountPrice : data.price,
          image: data.image,
          quantity: 1,
          size: size,
          color: color
        };

        if (index !== -1) cart[index].quantity += 1;
        else cart.push(productData);

        localStorage.setItem("cart", JSON.stringify(cart));
        window.dispatchEvent(new Event("cart-updated"));

        setMessages(prev => [...prev, {
          role: "assistant",
          content: `Dạ, tôi đã thêm sản phẩm "${data.name}" (Size: ${size || "M"}, Màu: ${color || "Original"}, Số lượng: 1) vào giỏ hàng thành công!`
        }]);
      }
    } catch (err) {
      console.error("❌ Lỗi thêm vào giỏ hàng trực tiếp từ chatbot:", err);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    if (isLiveChat) {
      if (!connection) {
         showToast("Chưa kết nối được đến máy chủ Live Chat.");
         return;
      }
      const userMessage = input.trim();
      setInput("");
      setMessages(prev => [...prev, { role: "user", content: userMessage }]);
      setLoading(true);

      try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        const customerName = user.fullName || user.name || user.username || "Khách ẩn danh";
        await connection.invoke("SendMessageToAdmin", clientId, customerName, userMessage);
      } catch (e) {
        console.error("Lỗi gửi tin nhắn live chat", e);
        setMessages(prev => [...prev, { role: "assistant", content: "Lỗi kết nối đến tổng đài. Vui lòng thử lại sau." }]);
      } finally {
        setLoading(false);
      }
      return;
    }

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setLoading(true);

    const lowerMsg = userMessage.toLowerCase();

    // 1. Check if user wants to add currently viewed product to cart
    if (selectedProduct && productDetail && (lowerMsg.includes("thêm vào giỏ") || lowerMsg.includes("them vao gio") || lowerMsg.includes("mua"))) {
      handleAddToCart();
      setTimeout(() => {
        setMessages(prev => [...prev, { 
          role: "assistant", 
          content: `Dạ, tôi đã thêm sản phẩm "${productDetail.name}" (Size: ${detailSize || "M"}, Màu: ${detailColor || "Original"}, Số lượng: ${detailQty}) vào giỏ hàng cho bạn rồi nhé!` 
        }]);
        setLoading(false);
      }, 500);
      return;
    }

    // 2. Check if user wants to add a product by name/keyword to cart (without having overlay open)
    if (lowerMsg.includes("thêm vào giỏ") || lowerMsg.includes("them vao gio") || lowerMsg.includes("thêm sản phẩm") || lowerMsg.includes("them san pham")) {
      let cleanKeyword = userMessage
        .replace(/thêm vào giỏ hàng/gi, "")
        .replace(/them vao gio hang/gi, "")
        .replace(/thêm vào giỏ/gi, "")
        .replace(/them vao gio/gi, "")
        .replace(/thêm sản phẩm vào giỏ/gi, "")
        .replace(/thêm sản phẩm/gi, "")
        .replace(/them san pham/gi, "")
        .trim();

      if (cleanKeyword.length > 0) {
        try {
          const res = await fetch(`${config.API_BASE_URL}/Products`);
          if (res.ok) {
            const products = await res.json();
            const matched = products.find(p => 
              !p.isDeleted && p.name.toLowerCase().includes(cleanKeyword.toLowerCase())
            );

            if (matched) {
              const detailRes = await fetch(`${config.API_BASE_URL}/Products/${matched.id}`);
              if (detailRes.ok) {
                const detailData = await detailRes.json();
                let size = "";
                let color = "";
                let variantId = null;
                if (detailData.productVariants?.length > 0) {
                  const first = detailData.productVariants[0];
                  if (first.attributeSize) size = first.attributeSize.name;
                  if (first.attributeColor) color = first.attributeColor.name;
                  variantId = first.id;
                }

                const cart = JSON.parse(localStorage.getItem("cart") || "[]");
                const index = cart.findIndex((item) => item.id === detailData.id && item.size === size && item.color === color);

                const productData = {
                  id: detailData.id,
                  variantId: variantId,
                  name: detailData.name,
                  price: detailData.price,
                  image: detailData.image,
                  quantity: 1,
                  size: size,
                  color: color
                };

                if (index !== -1) cart[index].quantity += 1;
                else cart.push(productData);

                localStorage.setItem("cart", JSON.stringify(cart));
                window.dispatchEvent(new Event("cart-updated"));

                setMessages(prev => [...prev, { 
                  role: "assistant", 
                  content: `Dạ, tôi đã thêm sản phẩm "${detailData.name}" (Size: ${size || "M"}, Màu: ${color || "Original"}) vào giỏ hàng của bạn rồi nhé!` 
                }]);
                setLoading(false);
                return;
              }
            } else {
              setMessages(prev => [...prev, { 
                role: "assistant", 
                content: `Xin lỗi, tôi tìm không thấy sản phẩm nào có tên tương tự như "${cleanKeyword}". Bạn hãy kiểm tra lại tên sản phẩm nhé!` 
              }]);
              setLoading(false);
              return;
            }
          }
        } catch (err) {
          console.error("❌ Lỗi tự động tìm sản phẩm thêm vào giỏ:", err);
        }
      }
    }

    // 3. Check if user wants to view orders
    if (lowerMsg.includes("xem đơn hàng") || lowerMsg.includes("xem don hang") || lowerMsg.includes("đơn hàng của tôi") || lowerMsg.includes("don hang cua toi") || lowerMsg.includes("cho tôi xem đơn hàng") || lowerMsg.includes("cho toi xem don hang") || lowerMsg.includes("đơn hàng")) {
      const token = localStorage.getItem("token");
      const savedUser = localStorage.getItem("user");

      if (!token || !savedUser) {
        setTimeout(() => {
          setMessages(prev => [...prev, { 
            role: "assistant", 
            content: "Bạn cần đăng nhập để xem đơn hàng của mình nhé!",
            actions: [
              { label: "ĐĂNG NHẬP NGAY", type: "link", url: "/login", icon: "user" }
            ]
          }]);
          setLoading(false);
        }, 500);
        return;
      }

      try {
        const parsedUser = JSON.parse(savedUser);
        const res = await fetch(`${config.API_BASE_URL}/Orders`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            const userOrders = data.filter(o => o.userId === parsedUser.id).sort((a, b) => b.id - a.id);
            
            if (userOrders.length === 0) {
              setMessages(prev => [...prev, { 
                role: "assistant", 
                content: "Bạn chưa có đơn hàng nào tại Trapstar. Hãy khám phá bộ sưu tập mới của chúng tôi để mua sắm ngay nhé!",
                actions: [
                  { label: "BẮT ĐẦU MUA SẮM", type: "link", url: "/san-pham", icon: "search" }
                ]
              }]);
            } else {
              let content = `Dạ, đây là danh sách đơn hàng gần đây của bạn:\n\n`;
              userOrders.slice(0, 3).forEach((order, idx) => {
                const statusLabel = order.status === "Pending" ? "Đang chờ" : order.status === "Confirmed" ? "Đã xác nhận" : order.status === "Shipping" ? "Đang giao" : order.status === "Completed" ? "Hoàn thành" : order.status === "Cancelled" ? "Đã hủy" : order.status;
                content += `${idx + 1}. **Đơn hàng #${order.id}** (${new Date(order.orderDate).toLocaleDateString("vi-VN")})\n`;
                content += `   • Trạng thái: ${statusLabel}\n`;
                content += `   • Tổng tiền: ${order.totalAmount?.toLocaleString("vi-VN")}₫\n`;
                content += `   • Thanh toán: ${order.paymentMethod}\n\n`;
              });

              setMessages(prev => [...prev, { 
                role: "assistant", 
                content: content,
                actions: [
                  { label: "QUẢN LÝ TẤT CẢ ĐƠN HÀNG", type: "link", url: "/orders", icon: "package" }
                ]
              }]);
            }
          }
        }
      } catch (err) {
        console.error("Lỗi xem đơn hàng trong chatbot:", err);
        setMessages(prev => [...prev, { role: "assistant", content: "Đã xảy ra lỗi khi lấy danh sách đơn hàng. Bạn thử lại sau nhé!" }]);
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      const res = await fetch(`${config.API_BASE_URL}/AiChat`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token") || ""}`
        },
        body: JSON.stringify({ 
          message: userMessage,
          history: messages.slice(-5) // Send last 5 messages for context
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setMessages(prev => [...prev, { role: "assistant", ...data }]);
      } else {
        setMessages(prev => [...prev, { role: "assistant", content: "Xin lỗi, tôi đang bận một chút. Bạn thử lại sau nhé!" }]);
      }
    } catch (error) {
      console.error("❌ Lỗi Chat AI:", error);
      setMessages(prev => [...prev, { role: "assistant", content: "Có lỗi xảy ra khi kết nối với AI. Vui lòng kiểm tra lại kết nối mạng." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button 
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-8 right-8 z-[150] w-16 h-16 bg-black text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all duration-500 ${isOpen ? 'opacity-0 scale-0' : 'opacity-100 scale-100'}`}
      >
        <div className="relative">
           <MessageSquare size={28} />
           <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-600 rounded-full border-2 border-black animate-pulse"></span>
        </div>
      </button>

      {/* Chat Window */}
      <div className={`fixed bottom-8 right-8 z-[200] w-[400px] max-w-[calc(100vw-4rem)] h-[600px] max-h-[calc(100vh-8rem)] bg-white shadow-[0_40px_80px_rgba(0,0,0,0.25)] flex flex-col overflow-hidden transition-all duration-700 cubic-bezier(0.4, 0, 0.2, 1) ${isOpen ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-20 opacity-0 scale-90 pointer-events-none'}`}>
        
         {/* Header */}
        <div className="bg-black p-6 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-4 cursor-pointer" onClick={() => setIsLiveChat(!isLiveChat)} title="Nhấn để chuyển đổi chế độ Chat">
             <div className={`w-10 h-10 bg-white/10 rounded-full flex items-center justify-center ${!isLiveChat ? 'animate-pulse' : ''}`}>
                {isLiveChat ? <User size={24} className="text-white" /> : <Bot size={24} className="text-white" />}
             </div>
             <div>
                <h3 className="text-xs font-black uppercase tracking-widest italic">{isLiveChat ? 'LIVE SUPPORT' : 'TRAPSTAR AI ®'}</h3>
                <div className="flex items-center space-x-2">
                   <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                   <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{isLiveChat ? 'Chuyên viên' : 'Đang trực tuyến'}</span>
                </div>
             </div>
          </div>
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => {
                if (window.confirm("Bạn có chắc muốn xóa lịch sử trò chuyện?")) {
                  setMessages(defaultMessage);
                  localStorage.setItem("trapstar_chatHistory", JSON.stringify(defaultMessage));
                }
              }} 
              className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white"
              title="Xóa cuộc trò chuyện"
            >
              <Trash2 size={16} />
            </button>
            <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={20} /></button>
          </div>
        </div>

        {/* Product Detail Panel Overlay */}
        {selectedProduct && (
          <div className="absolute inset-x-0 bottom-[88px] top-[88px] bg-white z-[160] flex flex-col animate-slideUp">
             {/* Product Detail Header */}
             <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/50 shrink-0">
                <button 
                  onClick={() => setSelectedProduct(null)} 
                  className="flex items-center text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-black transition-colors"
                >
                   <ChevronLeft size={16} className="mr-1" /> Quay lại chat
                </button>
                <button onClick={() => setSelectedProduct(null)} className="p-1 hover:bg-gray-200 rounded-full transition-colors">
                   <X size={16} />
                </button>
             </div>

             {/* Detail Content */}
             <div className="flex-grow overflow-y-auto p-6 space-y-6 custom-scrollbar">
                {detailLoading ? (
                   <div className="flex flex-col items-center justify-center h-64 space-y-4">
                      <Loader2 size={32} className="animate-spin text-black" />
                      <p className="text-[10px] font-black tracking-widest text-gray-400 uppercase animate-pulse">Đang tải chi tiết...</p>
                   </div>
                ) : productDetail ? (
                   <>
                      {/* Product Image */}
                      <div className="relative aspect-[3/4] w-full overflow-hidden bg-gray-50 border border-gray-100 rounded-xl shadow-md">
                         <Image 
                           src={formatImageUrl(productDetail.image)} 
                           fill 
                           className="object-cover" 
                           alt={productDetail.name} 
                         />
                      </div>

                      {/* Product Info */}
                      <div className="space-y-2">
                         <span className="text-[9px] font-black text-red-600 uppercase tracking-widest">{productDetail.category?.name || "COLLECTION"}</span>
                         <h4 className="text-lg font-black uppercase tracking-tight italic leading-tight">{productDetail.name}</h4>
                         <p className="text-xl font-black text-black italic tracking-tighter">
                            {productDetail.discountPrice > 0 ? (
                               <>
                                 <span className="text-red-600">{Number(productDetail.discountPrice).toLocaleString("vi-VN")}₫ </span>
                                 <span className="text-xs text-gray-300 line-through font-normal">{Number(productDetail.price).toLocaleString("vi-VN")}₫</span>
                               </>
                            ) : (
                               `${Number(productDetail.price).toLocaleString("vi-VN")}₫`
                            )}
                         </p>
                      </div>

                      {/* Colors */}
                      {(() => {
                         const colors = [...new Set(productDetail.productVariants?.map(v => v.attributeColor?.name).filter(Boolean))];
                         if (colors.length === 0) return null;
                         return (
                            <div className="space-y-2">
                               <span className="text-[9px] font-black uppercase tracking-widest">Màu sắc: <span className="text-gray-400">{detailColor}</span></span>
                               <div className="flex flex-wrap gap-2">
                                  {colors.map(color => (
                                     <button
                                       key={color}
                                       type="button"
                                       onClick={() => setDetailColor(color)}
                                       className={`px-3 py-1.5 border text-[9px] font-black uppercase tracking-widest transition-all duration-300 ${detailColor === color ? 'bg-black text-white border-black' : 'bg-white text-black border-gray-100 hover:border-black'}`}
                                     >
                                        {color}
                                     </button>
                                  ))}
                               </div>
                            </div>
                         );
                      })()}

                      {/* Sizes */}
                      {(() => {
                         const sizes = [...new Set(productDetail.productVariants?.map(v => v.attributeSize?.name).filter(Boolean))];
                         const sizeList = sizes.length > 0 ? sizes : ["S", "M", "L", "XL"];
                         return (
                            <div className="space-y-2">
                               <span className="text-[9px] font-black uppercase tracking-widest">Kích thước: <span className="text-gray-400">{detailSize}</span></span>
                               <div className="grid grid-cols-4 gap-2">
                                  {sizeList.map(size => (
                                     <button
                                       key={size}
                                       type="button"
                                       onClick={() => setDetailSize(size)}
                                       className={`h-10 flex items-center justify-center text-[10px] font-black transition-all border ${detailSize === size ? 'bg-black text-white border-black' : 'bg-white text-black border-gray-100 hover:border-black'}`}
                                     >
                                        {size}
                                     </button>
                                  ))}
                               </div>
                            </div>
                         );
                      })()}

                      {/* Description */}
                      <div className="space-y-2 border-t border-gray-100 pt-4">
                         <span className="text-[9px] font-black uppercase tracking-widest text-red-600">Mô tả sản phẩm</span>
                         <p className="text-[10px] text-gray-500 leading-relaxed font-bold uppercase tracking-wider">
                            {productDetail.description || "Thiết kế hiện đại, chất liệu cao cấp mang lại sự thoải mái tối đa cho người mặc."}
                         </p>
                      </div>

                      {/* Additional Attributes */}
                      <div className="grid grid-cols-2 gap-2 text-[8px] font-black uppercase tracking-widest text-gray-400 italic">
                         <p>MATERIAL: {productDetail.material || "COTTON 100%"}</p>
                         <p>FIT: {productDetail.fit || "OVERSIZE"}</p>
                      </div>
                   </>
                ) : (
                   <div className="text-center py-12">
                      <p className="text-xs text-gray-500 font-bold uppercase">Không tìm thấy thông tin sản phẩm.</p>
                   </div>
                )}
             </div>

             {/* Bottom Action Bar */}
             {productDetail && !detailLoading && (
                <div className="p-4 border-t border-gray-100 bg-white shrink-0 flex items-center justify-between gap-4">
                   <div className="flex items-center border border-gray-100 bg-gray-50/50 p-0.5">
                      <button type="button" onClick={() => setDetailQty(q => Math.max(1, q - 1))} className="w-8 h-8 flex items-center justify-center hover:bg-black hover:text-white transition duration-300"><Minus size={10} /></button>
                      <span className="w-8 text-center font-black text-xs">{detailQty}</span>
                      <button type="button" onClick={() => setDetailQty(q => q + 1)} className="w-8 h-8 flex items-center justify-center hover:bg-black hover:text-white transition duration-300"><Plus size={10} /></button>
                   </div>

                   <button
                     type="button"
                     onClick={handleAddToCart}
                     className={`flex-grow h-10 text-[9px] font-black uppercase tracking-widest transition-all duration-300 flex items-center justify-center ${addedToCart ? 'bg-green-600 text-white border-green-600' : 'bg-black text-white hover:bg-gray-800'}`}
                   >
                      {addedToCart ? (
                         <>
                            <CheckCircle size={14} className="mr-1.5 animate-bounce" /> Đã thêm vào giỏ
                         </>
                      ) : (
                         "Thêm vào giỏ"
                      )}
                   </button>
                </div>
             )}
          </div>
        )}

        {/* Messages Area */}
        <div ref={scrollRef} className="flex-grow overflow-y-auto p-6 space-y-6 custom-scrollbar bg-gray-50/50">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] flex items-start space-x-3 ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs font-black ${msg.role === 'user' ? 'bg-black text-white' : 'bg-red-600 text-white'}`}>
                  {msg.role === 'user' ? <User size={16} /> : (msg.role === 'admin' ? <User size={16} /> : <Bot size={16} />)}
                </div>
                <div className={`space-y-4 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                   <div className={`p-4 text-[11px] font-medium leading-relaxed shadow-sm ${msg.role === 'user' ? 'bg-black text-white rounded-2xl rounded-tr-none' : (msg.role === 'admin' ? 'bg-blue-600 text-white rounded-2xl rounded-tl-none' : 'bg-white text-black rounded-2xl rounded-tl-none border border-gray-100')}`}>
                      {msg.content?.startsWith('[IMAGE] ') ? (
                          <img 
                            src={`${config.API_BASE_URL.replace('/api', '')}${msg.content.substring(8)}`} 
                            alt="attachment" 
                            onClick={() => setPreviewImage(`${config.API_BASE_URL.replace('/api', '')}${msg.content.substring(8)}`)}
                            className="max-w-full rounded-lg mt-1 cursor-pointer hover:opacity-90 transition-opacity"
                          />
                      ) : (
                          msg.content
                      )}
                   </div>
                   
                   {/* Product Suggestions (if any) */}
                   {msg.products && (
                      <div className="grid grid-cols-1 gap-3 w-full">
                         {msg.products.map(p => (
                            <button
                               key={p.id}
                               onClick={() => handleViewDetail(p.id, p.isFlashSale, p.discount, p.price)}
                               className="flex items-center space-x-4 bg-white p-3 rounded-xl border border-gray-100 hover:border-black transition-all group shadow-sm text-left w-full"
                            >
                               <div className="relative w-16 h-16 bg-gray-50 shrink-0 overflow-hidden rounded-lg">
                                  <Image src={formatImageUrl(p.image)} fill className="object-cover group-hover:scale-110 transition-transform" alt={p.name} suppressHydrationWarning />
                               </div>
                               <div className="flex-grow min-w-0">
                                  <p className="text-[10px] font-black uppercase truncate italic">{p.name}</p>
                                  <div className="flex items-center space-x-2">
                                     <p className="text-[10px] font-bold text-red-600 italic">{Number(p.price).toLocaleString("vi-VN")}₫</p>
                                     {p.isFlashSale && p.originalPrice > p.price && (
                                        <p className="text-[8px] font-medium text-gray-300 line-through tracking-tighter">{Number(p.originalPrice).toLocaleString("vi-VN")}₫</p>
                                     )}
                                  </div>
                               </div>
                               <ArrowRight size={14} className="text-gray-300 group-hover:text-black transition-colors" />
                            </button>
                         ))}
                      </div>
                   )}

                   {/* Coupon Suggestions (if any) */}
                   {msg.coupons && (
                      <div className="grid grid-cols-1 gap-3 w-full mt-2">
                         {msg.coupons.map(c => (
                            <div
                               key={c.code}
                               className="bg-white p-4 rounded-xl border border-red-100 shadow-sm flex flex-col gap-2 relative overflow-hidden"
                            >
                               <div className="absolute top-0 right-0 w-16 h-16 bg-red-50 rounded-bl-full -z-10"></div>
                               <div className="flex justify-between items-center">
                                  <span className="text-[12px] font-black uppercase text-red-600 bg-red-50 px-2 py-1 rounded border border-red-100 border-dashed">
                                     {c.code}
                                  </span>
                                  <button
                                     onClick={() => {
                                        navigator.clipboard.writeText(c.code);
                                        showToast("Đã sao chép mã: " + c.code);
                                     }}
                                     className="text-[9px] font-bold text-gray-500 hover:text-black uppercase underline cursor-pointer"
                                  >
                                     Sao chép
                                  </button>
                               </div>
                               <p className="text-[11px] font-bold text-gray-800 leading-tight mt-1">
                                  {c.description}
                               </p>
                            </div>
                         ))}
                      </div>
                   )}

                   {/* Action Buttons */}
                   {msg.actions && (
                      <div className="flex flex-wrap gap-2">
                         {msg.actions.map((act, idx) => (
                            <button 
                              key={idx}
                              onClick={() => {
                                if (act.type === 'link') window.location.href = act.url;
                                 if (act.type === 'suggest') setInput(act.text);
                                 if (act.type === 'add_to_cart_direct') handleAddToCartDirect(act.text);
                              }}
                              className="px-4 py-2 bg-white border border-gray-100 rounded-full text-[9px] font-black uppercase tracking-widest hover:border-black transition-all shadow-sm flex items-center space-x-2"
                            >
                               {act.icon === 'search' && <Search size={10} />}
                               {act.icon === 'cart' && <ShoppingCart size={10} />}
                               {act.icon === 'package' && <Package size={10} />}
                               <span>{act.label}</span>
                            </button>
                         ))}
                      </div>
                   )}
                </div>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
               <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center animate-bounce">
                     <Bot size={16} />
                  </div>
                  <div className="bg-white border border-gray-100 p-4 rounded-2xl rounded-tl-none shadow-sm">
                     <Loader2 size={16} className="animate-spin text-gray-400" />
                  </div>
               </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-6 bg-white border-t border-gray-100 shrink-0">
          <div className="relative flex items-center">
            {isLiveChat && (
              <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingImg}
                className="absolute left-2 w-10 h-10 flex items-center justify-center text-gray-400 hover:text-black transition-colors disabled:opacity-50 z-10"
              >
                {uploadingImg ? <Loader2 size={18} className="animate-spin" /> : <ImageIcon size={18} />}
                <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleImageUpload} />
              </button>
            )}
            <input 
              type="text" 
              placeholder="Bạn muốn hỏi gì..." 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              className={`w-full bg-gray-50 border-none focus:ring-1 focus:ring-black rounded-full py-4 ${isLiveChat ? 'pl-12' : 'pl-6'} pr-14 text-[11px] font-bold uppercase tracking-widest outline-none transition-all`}
            />
            <button 
              onClick={handleSend}
              disabled={loading}
              className="absolute right-2 w-10 h-10 bg-black text-white rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all disabled:opacity-20"
            >
              <Send size={18} />
            </button>
          </div>
          <p className="text-[8px] text-gray-400 font-black uppercase tracking-[0.2em] text-center mt-4 italic">Powered by Trapstar AI Studio ®</p>
        </div>

      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #eee; border-radius: 10px; }

        @keyframes slideUp {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        
        .animate-slideUp {
          animation: slideUp 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }
      `}</style>
      {/* Toast Notification */}
      <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-[300] bg-black text-white px-6 py-3 rounded-full font-black text-xs uppercase tracking-widest shadow-2xl transition-all duration-300 ${toastMessage ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10 pointer-events-none'}`}>
        {toastMessage}
      </div>

      {/* Image Preview Overlay */}
      {previewImage && (
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 p-4 cursor-zoom-out animate-fade-in"
          onClick={() => setPreviewImage(null)}
        >
          <img 
            src={previewImage} 
            alt="Preview" 
            className="max-w-full max-h-[90vh] object-contain shadow-2xl rounded-lg pointer-events-none" 
          />
          <button 
            className="absolute top-6 right-6 w-12 h-12 bg-white/10 text-white rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
            onClick={(e) => { e.stopPropagation(); setPreviewImage(null); }}
          >
            <X size={24} />
          </button>
        </div>
      )}
    </>
  );
}
