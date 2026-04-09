"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [mainImage, setMainImage] = useState("");
  const [activeTab, setActiveTab] = useState("description");

  useEffect(() => {
    fetch(`http://127.0.0.1:8000/api/product/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setProduct(data);
        setMainImage(getImageUrl(data));
      })
      .catch((err) => console.error("Lỗi fetch product:", err));
  }, [id]);

  const getImageUrl = (product) => {
    if (!product) return "";
    if (product.thumbnail) {
      if (product.thumbnail.startsWith("http")) return product.thumbnail;
      if (product.thumbnail.includes("storage/"))
        return `http://127.0.0.1:8000/${product.thumbnail.replace(/^\/?/, "")}`;
      return `http://127.0.0.1:8000/storage/uploads/products/${product.thumbnail}`;
    }
    if (product.images && product.images.length > 0) {
      return `http://127.0.0.1:8000/${product.images[0].image.replace(/^\/?/, "")}`;
    }
    return `http://127.0.0.1:8000/storage/uploads/products/placeholder.png`;
  };

  if (!product) return <p className="text-center text-gray-500">Đang tải sản phẩm...</p>;

  return (
    <div className="bg-gray-50 min-h-screen text-gray-900 p-10">
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Ảnh sản phẩm */}
        <div>
          <div className="rounded-lg overflow-hidden shadow-lg">
            <img
              src={mainImage}
              alt={product.name}
              className="w-full h-[500px] object-cover"
            />
          </div>
          <div className="flex gap-4 mt-4">
            {[product.thumbnail, ...(product.images || []).map((img) => img.image)]
              .filter(Boolean)
              .map((img, idx) => {
                const url = img.includes("storage/")
                  ? `http://127.0.0.1:8000/${img}`
                  : `http://127.0.0.1:8000/storage/uploads/products/${img}`;
                return (
                  <img
                    key={idx}
                    src={url}
                    alt={`Ảnh ${idx}`}
                    className={`w-24 h-24 object-cover rounded-lg border-2 cursor-pointer ${
                      mainImage === url ? "border-red-500" : "border-transparent"
                    }`}
                    onClick={() => setMainImage(url)}
                  />
                );
              })}
          </div>
        </div>

        {/* Thông tin sản phẩm */}
        <div>
          <h1 className="text-3xl font-bold mb-4">{product.name}</h1>
          <p className="text-2xl font-semibold text-red-500 mb-4">
            {Number(product.price_buy).toLocaleString("vi-VN")}₫
          </p>
          <p className="text-gray-600 mb-6">
            {product.description || "Sản phẩm hiện chưa có mô tả chi tiết."}
          </p>
        </div>
      </div>
    </div>
  );
}
