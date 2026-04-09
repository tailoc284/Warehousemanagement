"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function ProductViewPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`http://localhost:8000/api/product/${id}`);
        const data = await res.json();

        if (!res.ok || !data.status) {
          throw new Error(data.message || "Không thể tải dữ liệu sản phẩm");
        }

        setProduct(data.data);
      } catch (err) {
        console.error("❌ Lỗi tải sản phẩm:", err);
        setError(err.message);
      }
    }

    if (id) fetchProduct();
  }, [id]);

  // ✅ Sửa lại để ưu tiên image_url (tránh lỗi 403)
  const getImageUrl = (img) => {
    if (!img) return "/no-image.png";

    // Nếu API trả về object có image_url
    if (typeof img === "object" && img.image_url) return img.image_url;

    // Nếu là chuỗi URL tuyệt đối
    if (typeof img === "string" && img.startsWith("http")) return img;

    // Nếu là đường dẫn trong storage
    if (typeof img === "string") {
      if (img.startsWith("uploads/"))
        return `http://127.0.0.1:8000/storage/${img}`;
      if (img.startsWith("storage/")) return `http://127.0.0.1:8000/${img}`;
    }

    return "/no-image.png";
  };

  if (error)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#ECE0D1] text-red-700 text-lg font-medium">
        ⚠️ {error}
      </div>
    );

  if (!product)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#ECE0D1] text-[#3E2723] text-lg font-medium">
        ⏳ Đang tải sản phẩm...
      </div>
    );

  return (
    <div className="min-h-screen bg-[#ECE0D1] py-10 px-6">
      <div className="max-w-3xl mx-auto bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border border-[#D7CCC8]">
        <div className="p-6 border-b border-[#BCAAA4] bg-gradient-to-r from-[#4E342E] to-[#3E2723] rounded-t-2xl">
          <h1 className="text-2xl font-bold text-[#F5F5F5] text-center">
            🛍️ Chi tiết sản phẩm
          </h1>
        </div>

        <div className="p-6 text-[#3E2723] space-y-3">
          <p>
            <strong className="text-[#5D4037]">ID:</strong> {product.id}
          </p>
          <p>
            <strong className="text-[#5D4037]">Tên:</strong> {product.name}
          </p>
          <p>
            <strong className="text-[#5D4037]">Slug:</strong> {product.slug}
          </p>
          <p>
            <strong className="text-[#5D4037]">Giá gốc:</strong>{" "}
            {product.price_root?.toLocaleString()} đ
          </p>
          <p>
            <strong className="text-[#5D4037]">Giá bán:</strong>{" "}
            {product.price_buy?.toLocaleString()} đ
          </p>
          <p>
            <strong className="text-[#5D4037]">Mô tả:</strong>{" "}
            {product.description}
          </p>

          {(product.thumbnail || product.thumbnail_url) && (
            <div className="mt-5">
              <h2 className="font-semibold mb-2 text-[#4E342E]">
                Ảnh đại diện:
              </h2>
              <img
                src={getImageUrl(product.thumbnail_url || product.thumbnail)}
                alt={product.name}
                className="w-60 h-60 object-cover rounded-xl border border-[#BCAAA4] shadow"
              />
            </div>
          )}

          {/* ✅ Sửa phần ảnh chi tiết */}
          {product.images?.length > 0 && (
            <div className="mt-6">
              <h2 className="font-semibold mb-2 text-[#4E342E]">
                Hình ảnh chi tiết:
              </h2>
              <div className="flex flex-wrap gap-3">
                {product.images.map((img) => (
                  <img
                    key={img.id || img.image}
                    src={getImageUrl(img.image_url || img.image)}
                    alt="Ảnh chi tiết"
                    className="w-24 h-24 object-cover rounded-lg border border-[#BCAAA4] shadow hover:scale-105 transition"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
