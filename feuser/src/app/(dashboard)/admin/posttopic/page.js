"use client";
import React, { useEffect, useState } from "react";

export default function PostTopicPage() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage] = useState(5);

  // Form thêm/sửa chủ đề
  const [form, setForm] = useState({ name: "", id: null });

  // Lấy token admin
  useEffect(() => {
    const t = typeof window !== "undefined" ? localStorage.getItem("adminToken") : null;
    setToken(t);
  }, []);

  // Hàm tạo slug từ name
  const generateSlug = (name) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")  // loại bỏ ký tự đặc biệt
      .replace(/\s+/g, "-");     // thay space thành -
  };

  // Fetch danh sách chủ đề
  useEffect(() => {
    if (!token) return;

    const fetchTopics = async () => {
      try {
        setLoading(true);
        const res = await fetch("http://localhost:8000/api/topic", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (json.status) setTopics(Array.isArray(json.data) ? json.data : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTopics();
  }, [token]);

  // Thêm / Cập nhật chủ đề
  const handleSubmit = async () => {
    if (!form.name) return alert("Vui lòng nhập tên chủ đề!");

    const method = form.id ? "PUT" : "POST";
    const url = form.id
      ? `http://localhost:8000/api/topic/${form.id}`
      : "http://localhost:8000/api/topic";

    const body = {
      name: form.name,
      slug: generateSlug(form.name),
    };

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (json.status) {
        alert(form.id ? "Cập nhật chủ đề thành công!" : "Thêm chủ đề thành công!");
        setTopics(
          form.id
            ? topics.map((t) => (t.id === form.id ? json.data : t))
            : [json.data, ...topics]
        );
        setForm({ name: "", id: null });
      } else alert("Thao tác thất bại: " + json.message);
    } catch (err) {
      console.error(err);
      alert("Có lỗi xảy ra!");
    }
  };

  // Xóa chủ đề
  const handleDelete = async (id) => {
    if (!confirm("Bạn có chắc muốn xóa chủ đề này?")) return;
    try {
      const res = await fetch(`http://localhost:8000/api/topic/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.status) setTopics(topics.filter((t) => t.id !== id));
      else alert("Xóa thất bại: " + json.message);
    } catch (err) {
      console.error(err);
      alert("Có lỗi xảy ra!");
    }
  };

  // Filter + Pagination
  const filtered = topics.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.ceil(filtered.length / perPage);
  const displayed = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="p-6 bg-gray-900 min-h-screen text-white">
      <div className="bg-black shadow-xl rounded-lg p-6">
        <h1 className="text-3xl font-bold text-red-600 mb-6 border-b border-red-600 pb-3">
          📝 Quản lý chủ đề bài viết
        </h1>

        {/* Form thêm/sửa */}
        <div className="mb-6 flex flex-wrap gap-4 items-end">
          <input
            type="text"
            placeholder="Tên chủ đề"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3 py-2 rounded border border-gray-700 bg-gray-800 focus:outline-none"
          />
          <button
            onClick={handleSubmit}
            className="bg-red-600 px-4 py-2 rounded hover:bg-red-700 transition"
          >
            {form.id ? "Cập nhật" : "Thêm chủ đề"}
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
            placeholder="Tìm kiếm chủ đề..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-3 py-2 rounded border border-gray-700 bg-gray-800 focus:outline-none"
          />
        </div>

        {/* Bảng chủ đề */}
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-700">
            <thead className="bg-gray-800 text-red-500">
              <tr>
                <th className="border p-3">#</th>
                <th className="border p-3 text-left">Tên chủ đề</th>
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
                displayed.map((t, index) => (
                  <tr key={t.id} className="hover:bg-gray-800 transition">
                    <td className="border p-3 text-red-400">
                      {index + 1 + (page - 1) * perPage}
                    </td>
                    <td className="border p-3">{t.name}</td>
                    <td className="border p-3 text-center flex justify-center gap-2">
                      <button
                        onClick={() => setForm({ name: t.name, id: t.id })}
                        className="bg-yellow-600 px-3 py-1 rounded hover:bg-yellow-700 transition"
                      >
                        Sửa
                      </button>
                      <button
                        onClick={() => handleDelete(t.id)}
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
                  className={`px-3 py-1 rounded ${
                    page === i + 1 ? "bg-red-600" : "bg-gray-700"
                  }`}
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
