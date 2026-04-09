"use client";
import { useEffect, useState } from "react";
import axios from "axios";

export default function MenuIndex() {
  const API_URL = "http://127.0.0.1:8000/api/menu";

  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: "",
    link: "",
    type: "custom",
    position: "mainmenu",
  });
  const [message, setMessage] = useState("");
  const [filterType, setFilterType] = useState("all");

  // 📦 Load danh sách menu
  useEffect(() => {
    fetchMenus();
  }, []);

  const fetchMenus = async () => {
    try {
      setLoading(true);
      const res = await axios.get(API_URL);
      setMenus(res.data);
    } catch (err) {
      console.error("Lỗi tải menu:", err);
    } finally {
      setLoading(false);
    }
  };

  // ➕ Thêm menu custom
  const handleAddMenu = async (e) => {
    e.preventDefault();
    try {
      await axios.post(API_URL, form);
      setMessage("Thêm menu thành công!");
      setForm({ name: "", link: "", type: "custom", position: "mainmenu" });
      fetchMenus();
    } catch (err) {
      setMessage("Lỗi khi thêm menu!");
      console.error(err);
    }
  };

  // ❌ Xóa menu
  const handleDelete = async (id) => {
    if (!confirm("Bạn có chắc muốn xóa menu này không?")) return;
    try {
      await axios.delete(`${API_URL}/${id}`);
      setMessage("Xóa menu thành công!");
      fetchMenus();
    } catch (err) {
      console.error(err);
      setMessage("Lỗi khi xóa menu!");
    }
  };

  // 🧩 Thêm menu từ nguồn
  const handleAddFromSource = async (source) => {
    try {
      await axios.post(`${API_URL}/add-${source}`);
      setMessage(`Đã thêm menu từ ${source}!`);
      fetchMenus();
    } catch (err) {
      console.error(err);
      setMessage(`Lỗi khi thêm menu từ ${source}`);
    }
  };

  // 🔹 Lọc menu theo type
  const filteredMenus =
    filterType === "all" ? menus : menus.filter((m) => m.type === filterType);

  if (loading) return <p className="p-6">Đang tải menu...</p>;

  return (
    <div className="p-6">
      <h2 className="text-2xl font-semibold mb-4">Quản lý Menu</h2>

      {/* ✅ Thông báo */}
      {message && (
        <div className="bg-green-100 text-green-700 p-2 mb-3 rounded">
          {message}
        </div>
      )}

      {/* 🔹 Form thêm menu custom */}
      <form
        onSubmit={handleAddMenu}
        className="grid grid-cols-4 gap-3 bg-gray-50 p-4 rounded-lg mb-6"
      >
        <input
          type="text"
          placeholder="Tên menu"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="border p-2 rounded"
          required
        />
        <input
          type="text"
          placeholder="Link"
          value={form.link}
          onChange={(e) => setForm({ ...form, link: e.target.value })}
          className="border p-2 rounded"
          required
        />
        <select
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
          className="border p-2 rounded"
        >
          <option value="custom">Tùy chỉnh</option>
          <option value="category">Danh mục</option>
          <option value="topic">Chủ đề</option>
          <option value="page">Trang</option>
        </select>
        <select
          value={form.position}
          onChange={(e) => setForm({ ...form, position: e.target.value })}
          className="border p-2 rounded"
        >
          <option value="mainmenu">Menu chính</option>
          <option value="footermenu">Menu footer</option>
        </select>

        <button
          type="submit"
          className="col-span-4 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
        >
          Thêm menu mới
        </button>
      </form>

      {/* 🧱 Nút thêm từ nguồn */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={() => handleAddFromSource("category")}
          className="bg-green-600 text-white px-3 py-2 rounded hover:bg-green-700"
        >
          + Thêm từ Danh mục
        </button>
        <button
          onClick={() => handleAddFromSource("topic")}
          className="bg-yellow-500 text-white px-3 py-2 rounded hover:bg-yellow-600"
        >
          + Thêm từ Chủ đề
        </button>
        <button
          onClick={() => handleAddFromSource("page")}
          className="bg-purple-600 text-white px-3 py-2 rounded hover:bg-purple-700"
        >
          + Thêm từ Trang (Page)
        </button>
      </div>

      {/* 🔹 Lọc menu */}
      <div className="mb-3">
        <label className="mr-2 font-medium">Lọc theo loại:</label>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="all">Tất cả</option>
          <option value="custom">Tùy chỉnh</option>
          <option value="category">Danh mục</option>
          <option value="topic">Chủ đề</option>
          <option value="page">Trang</option>
        </select>
      </div>

      {/* 📋 Bảng danh sách menu */}
      <div className="overflow-x-auto">
        <table className="w-full border border-gray-200">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="p-2 border">ID</th>
              <th className="p-2 border">Tên</th>
              <th className="p-2 border">Link</th>
              <th className="p-2 border">Loại</th>
              <th className="p-2 border">Vị trí</th>
              <th className="p-2 border">Trạng thái</th>
              <th className="p-2 border text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filteredMenus.length > 0 ? (
              filteredMenus.map((m) => (
                <tr key={m.id} className="hover:bg-gray-50">
                  <td className="p-2 border">{m.id}</td>
                  <td className="p-2 border">{m.name}</td>
                  <td className="p-2 border text-blue-600">{m.link}</td>
                  <td className="p-2 border">{m.type}</td>
                  <td className="p-2 border">{m.position}</td>
                  <td className="p-2 border">
                    {m.status === 1 ? "Hiển thị" : "Ẩn"}
                  </td>
                  <td className="p-2 border text-center">
                    <button
                      onClick={() => handleDelete(m.id)}
                      className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="p-4 border text-center" colSpan="7">
                  Chưa có menu nào
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
