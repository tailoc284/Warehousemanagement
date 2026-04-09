"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { PackagePlus, Loader2 } from "lucide-react";

export default function AdminAddProductPage() {
  const router = useRouter();
  const API_URL = "http://127.0.0.1:8000/api/admin/product";

  const [form, setForm] = useState({
    name: "",
    description: "",
    content: "",
    price_root: "",
    price_buy: "",
    price_sale: "",
    category_id: "",
  });
  const [thumbnail, setThumbnail] = useState(null);
  const [images, setImages] = useState([]);
  const [previewThumb, setPreviewThumb] = useState(null);
  const [previewImages, setPreviewImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // ✅ Upload ảnh xem trước
  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setThumbnail(file);
      setPreviewThumb(URL.createObjectURL(file));
    }
  };

  const handleImagesChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);
    setPreviewImages(files.map((f) => URL.createObjectURL(f)));
  };

  // ✅ Gửi form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, val]) => formData.append(key, val));
      if (thumbnail) formData.append("thumbnail", thumbnail);
      images.forEach((img) => formData.append("images[]", img));

      const res = await axios.post(API_URL, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data.status) {
        alert("✅ Thêm sản phẩm thành công!");
        router.push("/admin/products");
      } else {
        setMessage(res.data.message || "Có lỗi xảy ra");
      }
    } catch (err) {
      console.error(err);
      setMessage("❌ Lỗi khi thêm sản phẩm");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Render
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-red-600 text-white p-3 rounded-lg shadow">
            <PackagePlus size={28} />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            Thêm sản phẩm mới
          </h1>
        </div>

        {message && (
          <p className="text-center text-red-500 font-medium mb-4">{message}</p>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Tên sản phẩm */}
          <div>
            <label className="font-semibold text-gray-700">Tên sản phẩm</label>
            <input
              type="text"
              className="w-full mt-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          {/* Giá */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="font-semibold text-gray-700">Giá gốc</label>
              <input
                type="number"
                className="w-full mt-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                value={form.price_root}
                onChange={(e) =>
                  setForm({ ...form, price_root: e.target.value })
                }
                required
              />
            </div>
            <div>
              <label className="font-semibold text-gray-700">Giá bán</label>
              <input
                type="number"
                className="w-full mt-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                value={form.price_buy}
                onChange={(e) =>
                  setForm({ ...form, price_buy: e.target.value })
                }
                required
              />
            </div>
            <div>
              <label className="font-semibold text-gray-700">Giá KM</label>
              <input
                type="number"
                className="w-full mt-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                value={form.price_sale}
                onChange={(e) =>
                  setForm({ ...form, price_sale: e.target.value })
                }
              />
            </div>
          </div>

          {/* Mô tả & nội dung */}
          <div>
            <label className="font-semibold text-gray-700">Mô tả ngắn</label>
            <textarea
              className="w-full mt-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
              rows="2"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            ></textarea>
          </div>
          <div>
            <label className="font-semibold text-gray-700">Nội dung chi tiết</label>
            <textarea
              className="w-full mt-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
              rows="4"
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
            ></textarea>
          </div>

          {/* Danh mục */}
          <div>
            <label className="font-semibold text-gray-700">Danh mục (ID)</label>
            <input
              type="number"
              className="w-full mt-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
              value={form.category_id}
              onChange={(e) =>
                setForm({ ...form, category_id: e.target.value })
              }
              required
            />
          </div>

          {/* Thumbnail */}
          <div>
            <label className="font-semibold text-gray-700">Ảnh chính</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleThumbnailChange}
              className="mt-1 block w-full text-gray-700"
            />
            {previewThumb && (
              <img
                src={previewThumb}
                alt="Preview"
                className="mt-3 w-32 h-32 object-cover rounded-lg border"
              />
            )}
          </div>

          {/* Ảnh phụ */}
          <div>
            <label className="font-semibold text-gray-700">Ảnh phụ (nhiều ảnh)</label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImagesChange}
              className="mt-1 block w-full text-gray-700"
            />
            {previewImages.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {previewImages.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt={`Ảnh ${idx + 1}`}
                    className="w-20 h-20 object-cover rounded-lg border"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Nút hành động */}
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => router.push("/admin/products")}
              className="px-4 py-2 rounded-lg bg-gray-400 text-white hover:bg-gray-500 transition"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition disabled:opacity-70"
            >
              {loading && <Loader2 size={18} className="animate-spin" />}
              <span>{loading ? "Đang lưu..." : "Thêm sản phẩm"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
