"use client";
import { useState, useEffect } from "react";

export default function AdminPostsPage() {
  const initialPosts = [
    { id: 1, title: "Giày PUMA RS-X – Bùng nổ mùa hè", author: "Admin", date: "2025-08-01", status: "Xuất bản", image: "/image/baiviet1.jpg" },
    { id: 2, title: "Top 5 outfit cực chất với áo PUMA", author: "Admin", date: "2025-08-15", status: "Nháp", image: "/image/baiviet2.jpg" },
    { id: 3, title: "Khám phá bộ sưu tập mới 2025", author: "Editor", date: "2025-08-20", status: "Xuất bản", image: "/image/baiviet3.jpg" },
    { id: 4, title: "Sneakers hot trend 2025", author: "Admin", date: "2025-09-01", status: "Xuất bản", image: "/image/baiviet4.jpg" },
    { id: 5, title: "Phong cách thời trang hè", author: "Editor", date: "2025-09-05", status: "Nháp", image: "/image/baiviet5.jpg" },
  ];

  const [posts, setPosts] = useState(initialPosts);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 3;

  // 🔍 Tìm kiếm
  const filteredPosts = posts.filter(p => p.title.toLowerCase().includes(search.toLowerCase()));

  // 📄 Phân trang
  const indexOfLast = currentPage * postsPerPage;
  const indexOfFirst = indexOfLast - postsPerPage;
  const currentPosts = filteredPosts.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredPosts.length / postsPerPage);

  const handleDelete = (id) => {
    if (!confirm("Bạn có chắc muốn xóa bài viết này?")) return;
    setPosts(posts.filter(p => p.id !== id));
  };

  return (
    <div className="p-8 bg-[#f9f9f9] min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-black border-b-4 border-red-600 inline-block">
        Quản lý Bài viết
      </h1>

      {/* Tìm kiếm */}
      <div className="mb-4 flex gap-2">
        <input
          type="text"
          placeholder="Tìm kiếm bài viết..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border p-2 rounded w-full"
        />
      </div>

      {/* Bảng bài viết */}
      <div className="overflow-x-auto bg-white shadow rounded-lg">
        <table className="w-full text-left border-collapse">
          <thead className="bg-black text-white">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Ảnh</th>
              <th className="px-4 py-3">Tiêu đề</th>
              <th className="px-4 py-3">Tác giả</th>
              <th className="px-4 py-3">Ngày đăng</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-center">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {currentPosts.length > 0 ? currentPosts.map((p, index) => (
              <tr key={p.id} className="border-b hover:bg-gray-100">
                <td className="px-4 py-3">{indexOfFirst + index + 1}</td>
                <td className="px-4 py-3">
                  <img src={p.image} alt={p.title} className="w-20 h-14 object-cover rounded" />
                </td>
                <td className="px-4 py-3 font-semibold text-red-600">{p.title}</td>
                <td className="px-4 py-3">{p.author}</td>
                <td className="px-4 py-3">{p.date}</td>
                <td className={`px-4 py-3 font-semibold ${p.status === "Xuất bản" ? "text-green-600" : "text-gray-500"}`}>{p.status}</td>
                <td className="px-4 py-3 text-center space-x-3">
                  <button className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded">Sửa</button>
                  <button onClick={() => handleDelete(p.id)} className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded">Xóa</button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="7" className="text-center p-4">Không có bài viết nào</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Phân trang */}
      <div className="mt-4 flex justify-center gap-2">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
          <button
            key={page}
            onClick={() => setCurrentPage(page)}
            className={`px-3 py-1 rounded ${page === currentPage ? "bg-red-600 text-white" : "bg-gray-200"}`}
          >
            {page}
          </button>
        ))}
      </div>
    </div>
  );
}
