"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function EditUserPage() {
  const { id } = useParams();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    username: "",
    role: "customer",
    status: 1,
  });
  const [avatar, setAvatar] = useState(null);
  const [message, setMessage] = useState("");

  // Load dữ liệu user theo id
  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch(`http://127.0.0.1:8000/api/user/${id}`);
        if (!res.ok) throw new Error("Không lấy được dữ liệu user");
        const data = await res.json();

        // set form với dữ liệu từ DB
        setForm({
          name: data.name || "",
          email: data.email || "",
          phone: data.phone || "",
          username: data.username || "",
          role: data.roles || "customer",
          status: data.status ?? 1,
        });
      } catch (error) {
        console.error("Error:", error);
      }
    }
    if (id) fetchUser();
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setAvatar(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const formData = new FormData();
    Object.keys(form).forEach((key) => formData.append(key, form[key]));
    if (avatar) formData.append("avatar", avatar);

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/user/${id}`, {
        method: "POST", // Laravel PUT/PATCH cần spoof -> dùng POST + _method=PUT
        body: (() => {
          formData.append("_method", "PUT");
          return formData;
        })(),
      });

      const data = await res.json();
      if (!res.ok || !data.status) throw new Error(data.message);

      setMessage("✅ Cập nhật user thành công!");
    } catch (error) {
      console.error("Error:", error);
      setMessage("❌ Lỗi khi cập nhật user: " + error.message);
    }
  };

  return (
    <div className="p-6 bg-gray-900 rounded-xl shadow-lg border border-gray-700 max-w-3xl mx-auto">
      <h2 className="text-3xl font-bold mb-6 border-b pb-2 text-yellow-400 flex items-center gap-2">
        ✏️ Chỉnh Sửa User
      </h2>

      <form onSubmit={handleSubmit} className="grid grid-cols-3 gap-6 text-white">
        {/* Cột trái */}
        <div className="col-span-2 space-y-4">
          <div>
            <label className="block mb-1 font-semibold text-yellow-300">Tên user</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full p-2 border rounded bg-gray-800 border-gray-600 focus:ring-2 focus:ring-yellow-400"
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-semibold text-yellow-300">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="w-full p-2 border rounded bg-gray-800 border-gray-600 focus:ring-2 focus:ring-yellow-400"
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-semibold text-yellow-300">Số điện thoại</label>
            <input
              type="text"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              className="w-full p-2 border rounded bg-gray-800 border-gray-600 focus:ring-2 focus:ring-yellow-400"
            />
          </div>

          <div>
            <label className="block mb-1 font-semibold text-yellow-300">Tên đăng nhập</label>
            <input
              type="text"
              name="username"
              value={form.username}
              onChange={handleChange}
              className="w-full p-2 border rounded bg-gray-800 border-gray-600 focus:ring-2 focus:ring-yellow-400"
            />
          </div>
        </div>

        {/* Cột phải */}
        <div className="space-y-4">
          <div>
            <label className="block mb-1 font-semibold text-yellow-300">Quyền</label>
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className="w-full p-2 border rounded bg-gray-800 border-gray-600 focus:ring-2 focus:ring-yellow-400"
            >
              <option value="customer">Customer</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div>
            <label className="block mb-1 font-semibold text-yellow-300">Trạng thái</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full p-2 border rounded bg-gray-800 border-gray-600 focus:ring-2 focus:ring-yellow-400"
            >
              <option value={1}>Hoạt động</option>
              <option value={0}>Ngừng hoạt động</option>
            </select>
          </div>

          <div>
            <label className="block mb-1 font-semibold text-yellow-300">Ảnh đại diện</label>
            <input
              type="file"
              onChange={handleFileChange}
              className="w-full p-2 border rounded bg-gray-800 border-gray-600 focus:ring-2 focus:ring-yellow-400"
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="col-span-3 flex gap-4 mt-4">
          <button
            type="submit"
            className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg shadow-md transition"
          >
            💾 Lưu thay đổi
          </button>
          <button
            type="button"
            onClick={() => history.back()}
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg shadow-md transition"
          >
            ⬅️ Về danh sách
          </button>
        </div>
      </form>

      {message && (
        <p
          className={`mt-4 text-sm font-semibold ${
            message.includes("✅") ? "text-green-400" : "text-red-400"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
