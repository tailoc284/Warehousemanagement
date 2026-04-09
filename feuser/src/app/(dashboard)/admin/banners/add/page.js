"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import config from "@/utils/config";

export default function AddBannerPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [title, setTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [active, setActive] = useState(true);
  const [imageFile, setImageFile] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreviewImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      let imageUrl = "";

      // 1. Upload image if selected
      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);

        const uploadRes = await fetch(`${config.API_BASE_URL}/FileUpload`, {
          method: "POST",
          body: formData,
        });

        if (!uploadRes.ok) {
          throw new Error("Lỗi khi tải ảnh lên server");
        }

        const uploadData = await uploadRes.json();
        imageUrl = uploadData.url; // Target URL from backend FileUpload API
      }

      // 2. Create banner object
      const bannerData = {
        title,
        imageUrl,
        linkUrl,
        active,
      };

      const res = await fetch(`${config.API_BASE_URL}/banners`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bannerData),
      });

      if (!res.ok) {
        throw new Error("Lỗi khi thêm banner");
      }

      setMessage("✅ Thêm banner thành công!");
      setTimeout(() => router.push("/admin/banners"), 1000);
    } catch (err) {
      console.error(err);
      setMessage("❌ Lỗi: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4 md:px-12">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-3xl font-semibold text-gray-800 mb-6 border-b-4 border-red-600 inline-block">
          Thêm Banner Mới
        </h1>
        {message && (
          <div className="mb-4 text-center text-white py-2 rounded bg-blue-500">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-black">Tiêu đề banner</label>
            <input
              type="text"
              required
              className="w-full p-2 border rounded mt-1 text-black"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-black">Ảnh Banner</label>
            <input
              type="file"
              required
              accept="image/*"
              className="w-full p-2 border rounded mt-1 text-black"
              onChange={handleImageChange}
            />
            {previewImage && (
              <img
                src={previewImage}
                alt="Preview"
                className="w-full h-32 object-cover rounded shadow-md mt-2"
              />
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-black">Đường dẫn liên kết (Link)</label>
            <input
              type="text"
              className="w-full p-2 border rounded mt-1 text-black"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-black">Trạng thái</label>
            <select
              className="w-full p-2 border rounded mt-1 text-black"
              value={active ? "1" : "0"}
              onChange={(e) => setActive(e.target.value === "1")}
            >
              <option value="1">Hiển thị</option>
              <option value="0">Ẩn</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={() => router.push("/admin/banners")}
              className="px-5 py-2 border border-gray-400 rounded-lg hover:bg-gray-200 text-black"
            >
              Hủy
            </button>
            <button
              disabled={loading}
              type="submit"
              className="px-5 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg shadow hover:opacity-90"
            >
              {loading ? "Đang lưu..." : "Lưu banner"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
