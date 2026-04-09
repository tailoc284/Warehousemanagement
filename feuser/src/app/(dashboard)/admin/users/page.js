"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import config from "@/utils/config";

export default function UserListPage() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [page, setPage] = useState(1);
  const usersPerPage = 5;

  // 🟢 Lấy danh sách user
  const fetchUsers = async () => {
    try {
      const res = await fetch(`${config.API_BASE_URL}/accounts/users`);
      if (!res.ok) throw new Error('Không thể lấy danh sách user');
      const data = await res.json();
      // Java API trả trực tiếp mảng
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Lỗi lấy danh sách user:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // 🗑 Xóa user
  const handleDelete = async (id) => {
    if (!confirm("Bạn có chắc chắn muốn xóa user này?")) return;
    try {
      const res = await fetch(`${config.API_BASE_URL}/accounts/users/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        alert("Xóa thành công!");
        fetchUsers();
      } else {
        alert("Lỗi khi xóa user");
      }
    } catch (err) {
      console.error(err);
      alert("Xảy ra lỗi khi xóa user");
    }
  };

  // 🔄 Cập nhật trạng thái
  const handleToggleStatus = async (id, currentStatus) => {
    // Java service có thể không có endpoint toggle riêng, 
    // Giả sử dùng PUT để cập nhật toàn bộ user hoặc patch chuyên biệt.
    // Tạm thời để logic front-end chuyển đổi active.
    alert("Chức năng này cần endpoint PATCH/PUT cụ thể từ Backend");
  };

  // 🔍 Lọc + tìm kiếm client-side
  const filteredUsers = users
    .filter((u) =>
      (u.userName || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.userDetails?.email || '').toLowerCase().includes(search.toLowerCase())
    )
    .filter((u) => {
        if (!filterStatus) return true;
        return filterStatus === "active" ? u.active === 1 : u.active === 0;
    })
    .filter((u) => (filterStatus ? u.status === filterStatus : true));

  // 📄 Phân trang
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
  const startIndex = (page - 1) * usersPerPage;
  const displayedUsers = filteredUsers.slice(startIndex, startIndex + usersPerPage);

  if (loading)
    return <p className="p-8 text-center text-gray-500">Đang tải...</p>;

  return (
    <div className="p-8 min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h1 className="text-4xl font-bold text-black border-b-4 border-green-500 inline-block">
          Quản lý User
        </h1>
        <Link
          href="/admin/users/add"
          className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg shadow transition"
        >
          Thêm User
        </Link>
      </div>

      {/* Bộ lọc và tìm kiếm */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-3">
        <div className="flex gap-3 items-center">
          <input
            type="text"
            placeholder="Tìm kiếm theo tên hoặc email..."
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
            <option value="active">Hoạt động</option>
            <option value="inactive">Ngừng hoạt động</option>
          </select>
        </div>

        {/* Tổng số */}
        <p className="text-gray-700">
          Tổng: <b>{filteredUsers.length}</b> user
        </p>
      </div>

      {/* Bảng user */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 bg-white shadow-lg rounded-lg">
          <thead className="bg-indigo-100">
            <tr>
              {["ID", "Tên", "Email", "Phone", "Username", "Role", "Status", "Hành động"].map(
                (h) => (
                  <th
                    key={h}
                    className="px-6 py-3 text-left text-sm font-medium text-black uppercase tracking-wider"
                  >
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {displayedUsers.map((u) => (
              <tr key={u.id} className="hover:bg-indigo-50 transition">
                <td className="px-6 py-4 whitespace-nowrap text-black">{u.id}</td>
                <td className="px-6 py-4 text-black">
                  {u.userDetails ? `${u.userDetails.firstName} ${u.userDetails.lastName}` : (u.userName || '-')}
                </td>
                <td className="px-6 py-4 text-black">{u.userDetails?.email || "-"}</td>
                <td className="px-6 py-4 text-black">{u.userDetails?.phoneNumber || "-"}</td>
                <td className="px-6 py-4 text-black">{u.userName || "-"}</td>
                <td className="px-6 py-4 text-black">{u.role?.roleName || "USER"}</td>
                <td className="px-6 py-4 text-black">
                  {u.active === 1 ? "Hoạt động" : "Ngừng hoạt động"}
                </td>
                <td className="px-6 py-4 space-x-2">
                  <Link
                    href={`/admin/users/edit/${u.id}`}
                    className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-lg text-sm shadow transition"
                  >
                    Sửa
                  </Link>
                  <button
                    onClick={() => handleDelete(u.id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-sm shadow transition"
                  >
                    Xóa
                  </button>
                  <button
                    onClick={() => handleToggleStatus(u.id, u.active)}
                    className={`${
                      u.active === 1
                        ? "bg-blue-500 hover:bg-blue-600"
                        : "bg-gray-400 hover:bg-gray-500"
                    } text-white px-3 py-1 rounded-lg text-sm shadow transition`}
                  >
                    {u.active === 1 ? "Đang hoạt động" : "Ngừng hoạt động"}
                  </button>
                </td>
              </tr>
            ))}
            {displayedUsers.length === 0 && (
              <tr>
                <td colSpan={8} className="px-6 py-4 text-center text-black">
                  Không có user nào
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
