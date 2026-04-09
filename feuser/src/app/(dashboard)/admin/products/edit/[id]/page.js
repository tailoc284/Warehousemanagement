"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";

export default function EditProductPage() {
  const { id } = useParams();
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    content: "",
    price_root: 0,
    price_buy: 0,
    price_sale: 0,
    quantity: 0,
    status: 1,
    color: "",
    category_id: "",
    thumbnail: "",
    images: [],
  });

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const API_URL = "http://127.0.0.1:8000/api/admin/product";

  // Lấy thông tin sản phẩm
  const fetchProduct = async () => {
    try {
      const res = await axios.get(`${API_URL}/${id}`);
      const data = res.data.data;
      setForm({
        name: data.name || "",
        slug: data.slug || "",
        description: data.description || "",
        content: data.content || "",
        price_root: data.price_root || 0,
        price_buy: data.price_buy || 0,
        price_sale: data.price_sale || 0,
        quantity: data.quantity || 0,
        status: data.status || 1,
        color: data.color || "",
        category_id: data.category_id || "",
        thumbnail: data.thumbnail || "",
        images: data.images?.map((img) => img.image) || [],
      });
    } catch (err) {
      console.error("❌ Lỗi tải sản phẩm:", err);
      alert("Không thể tải dữ liệu sản phẩm!");
    } finally {
      setLoading(false);
    }
  };

  // Lấy danh mục
  const fetchCategories = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/admin/category");
      setCategories(res.data.data || []);
    } catch (err) {
      console.error("❌ Lỗi tải danh mục:", err);
    }
  };

  useEffect(() => {
    fetchProduct();
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/${id}?_method=PUT`, form);
      alert("✅ Cập nhật sản phẩm thành công!");
      router.push("/admin/products");
    } catch (err) {
      console.error("❌ Lỗi cập nhật:", err.response?.data || err.message);
      alert("❌ Cập nhật thất bại! Xem console để biết chi tiết.");
    }
  };

  const getImageUrl = (path, fallback = "/no-image.png") => {
    if (!path) return fallback;
    if (path.startsWith("uploads/")) return `http://127.0.0.1:8000/storage/${path}`;
    if (path.startsWith("storage/")) return `http://127.0.0.1:8000/${path}`;
    return path;
  };

  if (loading) return <p className="p-6">Đang tải dữ liệu...</p>;

  return (
    <div className="min-h-screen bg-[#ECE0D1] p-8">
      <h1 className="text-3xl font-bold mb-8 text-center text-[#3E2723]">
        🛠️ Chỉnh sửa sản phẩm
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white/90 p-8 rounded-2xl shadow-xl border border-[#D7CCC8] max-w-4xl mx-auto space-y-6"
      >
        {/* Name */}
        <div>
          <label className="font-semibold block mb-1 text-[#4E342E]">Tên sản phẩm</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            className="border border-[#BCAAA4] p-2 w-full rounded-lg focus:ring-2 focus:ring-[#795548]"
          />
        </div>

        {/* Slug */}
        <div>
          <label className="font-semibold block mb-1 text-[#4E342E]">Slug</label>
          <input
            name="slug"
            value={form.slug}
            onChange={handleChange}
            className="border border-[#BCAAA4] p-2 w-full rounded-lg focus:ring-2 focus:ring-[#795548]"
          />
        </div>

        {/* Category */}
        <div>
          <label className="font-semibold block mb-1 text-[#4E342E]">Danh mục</label>
          <select
            name="category_id"
            value={form.category_id}
            onChange={handleChange}
            className="border border-[#BCAAA4] p-2 w-full rounded-lg focus:ring-2 focus:ring-[#795548]"
          >
            <option value="">-- Chọn danh mục --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Thumbnail */}
        <div>
          <label className="font-semibold block mb-1 text-[#4E342E]">Ảnh đại diện</label>
          <input
            name="thumbnail"
            value={form.thumbnail}
            onChange={handleChange}
            placeholder="VD: uploads/products/abc.jpg"
            className="border border-[#BCAAA4] p-2 w-full rounded-lg focus:ring-2 focus:ring-[#795548]"
          />
          {form.thumbnail && (
            <img
              src={getImageUrl(form.thumbnail)}
              alt="preview"
              className="w-40 h-40 object-cover mt-3 rounded-xl border border-[#BCAAA4] shadow"
            />
          )}
        </div>

        {/* Images */}
        <div>
          <label className="font-semibold block mb-1 text-[#4E342E]">Ảnh chi tiết</label>
          <textarea
            name="images"
            value={form.images.join("\n")}
            onChange={(e) =>
              setForm({ ...form, images: e.target.value.split("\n") })
            }
            className="border border-[#BCAAA4] p-2 w-full rounded-lg focus:ring-2 focus:ring-[#795548] h-24"
          />
          {form.images.length > 0 && (
            <div className="flex flex-wrap gap-3 mt-3">
              {form.images.map((img, i) => (
                <img
                  key={i}
                  src={getImageUrl(img)}
                  alt={`Ảnh ${i + 1}`}
                  className="w-20 h-20 object-cover rounded-lg border border-[#BCAAA4] shadow"
                />
              ))}
            </div>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="font-semibold block mb-1 text-[#4E342E]">Mô tả</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            className="border border-[#BCAAA4] p-2 w-full rounded-lg focus:ring-2 focus:ring-[#795548] h-20"
          />
        </div>

        {/* Content */}
        <div>
          <label className="font-semibold block mb-1 text-[#4E342E]">Nội dung</label>
          <textarea
            name="content"
            value={form.content}
            onChange={handleChange}
            className="border border-[#BCAAA4] p-2 w-full rounded-lg focus:ring-2 focus:ring-[#795548] h-32"
          />
        </div>

        {/* Price and Quantity */}
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="font-semibold block mb-1 text-[#4E342E]">Giá gốc</label>
            <input
              name="price_root"
              type="number"
              value={form.price_root}
              onChange={handleChange}
              className="border border-[#BCAAA4] p-2 w-full rounded-lg focus:ring-2 focus:ring-[#795548]"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1 text-[#4E342E]">Giá bán</label>
            <input
              name="price_buy"
              type="number"
              value={form.price_buy}
              onChange={handleChange}
              className="border border-[#BCAAA4] p-2 w-full rounded-lg focus:ring-2 focus:ring-[#795548]"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1 text-[#4E342E]">Giá sale</label>
            <input
              name="price_sale"
              type="number"
              value={form.price_sale}
              onChange={handleChange}
              className="border border-[#BCAAA4] p-2 w-full rounded-lg focus:ring-2 focus:ring-[#795548]"
            />
          </div>
        </div>

        {/* Quantity, Status, Color */}
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="font-semibold block mb-1 text-[#4E342E]">Số lượng</label>
            <input
              name="quantity"
              type="number"
              value={form.quantity}
              onChange={handleChange}
              className="border border-[#BCAAA4] p-2 w-full rounded-lg focus:ring-2 focus:ring-[#795548]"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1 text-[#4E342E]">Trạng thái</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="border border-[#BCAAA4] p-2 w-full rounded-lg focus:ring-2 focus:ring-[#795548]"
            >
              <option value={1}>Hiển thị</option>
              <option value={0}>Ẩn</option>
            </select>
          </div>
          <div>
            <label className="font-semibold block mb-1 text-[#4E342E]">Màu sắc</label>
            <input
              name="color"
              value={form.color}
              onChange={handleChange}
              className="border border-[#BCAAA4] p-2 w-full rounded-lg focus:ring-2 focus:ring-[#795548]"
            />
          </div>
        </div>

        <button
          type="submit"
          className="bg-[#5D4037] hover:bg-[#3E2723] text-white font-semibold px-6 py-3 rounded-xl shadow-md transition duration-300"
        >
          💾 Cập nhật sản phẩm
        </button>
      </form>
    </div>
  );
}
