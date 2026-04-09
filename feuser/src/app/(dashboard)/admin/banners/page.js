'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import config from '@/utils/config';

export default function AdminBannersPage() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 🧭 Các biến lọc, tìm kiếm, phân trang
  const [filterStatus, setFilterStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const bannersPerPage = 5;

  // 🟢 Lấy danh sách banner
  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const res = await fetch(`${config.API_BASE_URL}/banners`);
        if (!res.ok) throw new Error('Không tìm thấy dữ liệu');
        const data = await res.json();
        // Java API trả thẳng về mảng hoặc object chứa list
        setBanners(Array.isArray(data) ? data : (data.content || []));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchBanners();
  }, []);

  // 🗑 Xóa banner
  const handleDelete = async (id) => {
    if (confirm('Bạn có chắc muốn xóa banner này?')) {
      try {
        const res = await fetch(`${config.API_BASE_URL}/banners/${id}`, {
          method: 'DELETE',
        });
        if (!res.ok) throw new Error('Xóa thất bại');
        setBanners(banners.filter((b) => b.id !== id));
        alert('Đã xóa banner thành công!');
      } catch (err) {
        setError(err.message);
      }
    }
  };

  // 🔍 Lọc + tìm kiếm client-side
  const filteredBanners = banners
    .filter((b) =>
      (b.title || '').toLowerCase().includes(search.toLowerCase())
    )
    .filter((b) =>
      filterStatus === "1" ? b.active === true : filterStatus === "0" ? b.active === false : true
    );

  // 📄 Phân trang client-side
  const totalPages = Math.ceil(filteredBanners.length / bannersPerPage);
  const startIndex = (page - 1) * bannersPerPage;
  const displayedBanners = filteredBanners.slice(
    startIndex,
    startIndex + bannersPerPage
  );

  if (loading) return <p className="p-8 text-center">Đang tải...</p>;
  if (error)
    return <p className="p-8 text-center text-red-600">{error}</p>;

  return (
    <div className="p-8 bg-[#f9f9f9] min-h-screen">
      {/* Tiêu đề */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h1 className="text-3xl font-bold text-black border-b-4 border-red-600 inline-block">
          Quản lý Banner
        </h1>

        <Link href="/admin/banners/add">
          <button className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded shadow transition duration-300">
            + Thêm banner
          </button>
        </Link>
      </div>

      {/* Bộ lọc và tìm kiếm */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-3">
        <div className="flex gap-3 items-center">
          <input
            type="text"
            placeholder="Tìm kiếm theo tiêu đề..."
            className="border px-3 py-2 rounded-lg w-64"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <select
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setPage(1);
            }}
            className="border px-3 py-2 rounded-lg"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="1">Hoạt động</option>
            <option value="0">Ẩn</option>
          </select>
        </div>

        <p className="text-gray-700">
          Tổng: <b>{filteredBanners.length}</b> banner
        </p>
      </div>

      {/* Bảng danh sách banner */}
      <div className="overflow-x-auto bg-white shadow-lg rounded-lg">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-800 text-white">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Ảnh</th>
              <th className="px-4 py-3">Tiêu đề</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-center">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {displayedBanners.map((b, index) => (
              <tr
                key={b.id}
                className="border-b hover:bg-gray-50 transition duration-200"
              >
                <td className="px-4 py-3">{startIndex + index + 1}</td>
                <td className="px-4 py-3">
                  <img
                    src={b.imageUrl}
                    alt={b.title}
                    className="w-32 h-16 object-cover rounded shadow-md"
                  />
                </td>
                <td className="px-4 py-3 font-semibold text-red-600">
                  {b.title}
                </td>
                <td
                  className={`px-4 py-3 font-medium ${
                    b.active ? 'text-green-600' : 'text-gray-500'
                  }`}
                >
                  {b.active ? 'Hoạt động' : 'Ẩn'}
                </td>
                <td className="px-4 py-3 text-center space-x-2">
                  <Link href={`/admin/banners/edit/${b.id}`}>
                    <button className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded shadow transition duration-300">
                      Sửa
                    </button>
                  </Link>
                  <button
                    onClick={() => handleDelete(b.id)}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded shadow transition duration-300"
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}

            {displayedBanners.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-6 text-center text-gray-600"
                >
                  Không có banner nào
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Phân trang */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-6 space-x-2">
          <button
            onClick={() => setPage((p) => Math.max(p - 1, 1))}
            disabled={page === 1}
            className="px-3 py-1 bg-gray-300 hover:bg-gray-400 text-black rounded disabled:opacity-50"
          >
            Trang trước
          </button>
          <span className="px-3 py-1 text-black">
            Trang {page}/{totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
            disabled={page === totalPages}
            className="px-3 py-1 bg-gray-300 hover:bg-gray-400 text-black rounded disabled:opacity-50"
          >
            Trang sau
          </button>
        </div>
      )}
    </div>
  );
}
