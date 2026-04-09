"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FiUsers, FiShoppingCart, FiPackage, FiLogOut, FiHome } from "react-icons/fi";

export default function AdminDashboard() {
  const router = useRouter();
  const [admin, setAdmin] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    const user = localStorage.getItem("adminInfo");

    if (!token || !user) {
      router.push("/admin/login");
    } else {
      setAdmin(JSON.parse(user));
    }
  }, [router]);

  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminInfo");
    router.push("/admin/login");
  };

  if (!admin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <p className="text-white text-xl animate-pulse">Đang kiểm tra thông tin...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-900 text-white">
      {/* Sidebar */}
      <div className="w-64 bg-gray-800 p-6 flex flex-col justify-between border-r border-gray-700">
        <div>
          <h2 className="text-2xl font-bold mb-8 text-indigo-400">Admin Panel</h2>

          <ul className="space-y-4">
            <li className="flex items-center gap-3 hover:text-indigo-400 cursor-pointer transition">
              <FiHome /> Dashboard
            </li>
            <li className="flex items-center gap-3 hover:text-indigo-400 cursor-pointer transition">
              <FiUsers /> Quản lý người dùng
            </li>
            <li className="flex items-center gap-3 hover:text-indigo-400 cursor-pointer transition">
              <FiPackage /> Quản lý sản phẩm
            </li>
            <li className="flex items-center gap-3 hover:text-indigo-400 cursor-pointer transition">
              <FiShoppingCart /> Quản lý đơn hàng
            </li>
          </ul>
        </div>

        <button
          className="flex items-center gap-3 text-red-400 hover:text-red-500 transition"
          onClick={logout}
        >
          <FiLogOut /> Đăng xuất
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 p-8">
        <h1 className="text-3xl font-bold mb-6">Chào mừng, {admin.name} 👋</h1>

        {/* Statistics Cards */}
        <div className="grid grid-cols-3 gap-6">
          <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700">
            <p className="text-gray-400 text-sm">Tổng người dùng</p>
            <h3 className="text-3xl font-bold mt-2">120</h3>
          </div>

          <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700">
            <p className="text-gray-400 text-sm">Sản phẩm</p>
            <h3 className="text-3xl font-bold mt-2">85</h3>
          </div>

          <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700">
            <p className="text-gray-400 text-sm">Đơn hàng</p>
            <h3 className="text-3xl font-bold mt-2">42</h3>
          </div>
        </div>
      </div>
    </div>
  );
}
