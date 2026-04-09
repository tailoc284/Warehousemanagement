"use client";
import React, { useEffect, useState } from "react";

export default function CategoryPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage] = useState(5);

  // Form thêm/sửa danh mục
  const [form, setForm] = useState({ name: "", id: null });

  // Lấy token admin
  useEffect(() => {
    const t = typeof window !== "undefined" ? localStorage.getItem("adminToken") : null;
    setToken(t);
  }, []);

  // Fetch danh mục
  useEffect(() => {
    if (!token) return;

    const fetchCategories = async () => {
      try {
        setLoading(true);
        const res = await fetch("http://localhost:8000/api/category", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (json.status) setCategories(Array.isArray(json.data) ? json.data : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, [token]);

  // Thêm / Cập nhật danh mục
  const handleSubmit = async () => {
    if (!form.name) return alert("Vui lòng nhập tên danh mục!");

    const method = form.id ? "PUT" : "POST";
    const url = form.id
      ? `http://localhost:8000/api/category/${form.id}`
      : "http://localhost:8000/api/category";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: form.name }),
      });
      const json = await res.json();
      if (json.status) {
        alert(form.id ? "Cập nhật danh mục thành công!" : "Thêm danh mục thành công!");
        setCategories(form.id
          ? categories.map(c => (c.id === form.id ? json.data : c))
          : [json.data, ...categories]);
        setForm({ name: "", id: null });
      } else alert("Thao tác thất bại: " + json.message);
    } catch (err) {
      console.error(err);
      alert("Có lỗi xảy ra!");
    }
  };

  // Xóa danh mục
  const handleDelete = async (id) => {
    if (!confirm("Bạn có chắc muốn xóa danh mục này?")) return;
    try {
      const res = await fetch(`http://localhost:8000/api/category/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.status) {
        setCategories(categories.filter(c => c.id !== id));
      } else alert("Xóa thất bại: " + json.message);
    } catch (err) {
      console.error(err);
      alert("Có lỗi xảy ra!");
    }
  };

  // Filter + Pagination
  const filtered = categories.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.ceil(filtered.length / perPage);
  const displayed = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="p-6 bg-gray-900 min-h-screen text-white">
      <div className="bg-black shadow-xl rounded-lg p-6">
        <h1 className="text-3xl font-bold text-red-600 mb-6 border-b border-red-600 pb-3">
          📂 Quản lý danh mục
        </h1>

        {/* Form thêm/sửa */}
        <div className="mb-6 flex flex-wrap gap-4 items-end">
          <input
            type="text"
            placeholder="Tên danh mục"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            className="px-3 py-2 rounded border border-gray-700 bg-gray-800 focus:outline-none"
          />
          <button
            onClick={handleSubmit}
            className="bg-red-600 px-4 py-2 rounded hover:bg-red-700 transition"
          >
            {form.id ? "Cập nhật" : "Thêm danh mục"}
          </button>
          {form.id && (
            <button
              onClick={() => setForm({ name: "", id: null })}
              className="bg-gray-700 px-4 py-2 rounded hover:bg-gray-600 transition"
            >
              Hủy
            </button>
          )}
        </div>

        {/* Tìm kiếm */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Tìm kiếm danh mục..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full px-3 py-2 rounded border border-gray-700 bg-gray-800 focus:outline-none"
          />
        </div>

        {/* Bảng danh mục */}
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-700">
            <thead className="bg-gray-800 text-red-500">
              <tr>
                <th className="border p-3">#</th>
                <th className="border p-3 text-left">Tên danh mục</th>
                <th className="border p-3 text-center">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="3" className="text-center p-3 text-gray-400">
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : displayed.length > 0 ? (
                displayed.map((c, index) => (
                  <tr key={c.id} className="hover:bg-gray-800 transition">
                    <td className="border p-3 text-red-400">{index + 1 + (page - 1) * perPage}</td>
                    <td className="border p-3">{c.name}</td>
                    <td className="border p-3 text-center flex justify-center gap-2">
                      <button
                        onClick={() => setForm({ name: c.name, id: c.id })}
                        className="bg-yellow-600 px-3 py-1 rounded hover:bg-yellow-700 transition"
                      >
                        Sửa
                      </button>
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="bg-red-600 px-3 py-1 rounded hover:bg-red-700 transition"
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="text-center p-3 text-gray-500">
                    Không có dữ liệu
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center mt-4 gap-2">
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`px-3 py-1 rounded ${page === i + 1 ? "bg-red-600" : "bg-gray-700"}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
