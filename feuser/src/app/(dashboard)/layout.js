"use client";

import "../globals.css";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLayout({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDropdown, setShowDropdown] = useState(false);
  const router = useRouter();

  const loadUserFromStorage = () => {
    const savedUser = localStorage.getItem("adminUser");
    setUser(savedUser ? JSON.parse(savedUser) : null);
  };

  useEffect(() => {
    loadUserFromStorage();
    setLoading(false);

    // ✅ Cập nhật UI mỗi khi có sự kiện thay đổi storage từ login
    window.addEventListener("adminStorageUpdate", loadUserFromStorage);

    return () => {
      window.removeEventListener("adminStorageUpdate", loadUserFromStorage);
    };
  }, []);

  const handleLogout = () => {
    // ✅ Xóa token và user khi đăng xuất
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");

    window.dispatchEvent(new Event("adminStorageUpdate"));
    router.push("/admin/login");
  };

  return (
    <html lang="vi">
      <body className="flex flex-col min-h-screen font-sans bg-black">
        {/* HEADER */}
        <header className="flex items-center justify-between px-6 py-3 bg-black text-white shadow-md sticky top-0 z-20">
          <a href="/admin" className="flex items-center gap-2">
            <img
              src="/image/logo.jpg"
              alt="Admin Logo"
              className="h-14 w-auto rounded-md shadow-lg"
            />
            <span className="text-xl font-bold text-red-500">PUMA Admin</span>
          </a>

          <nav className="hidden md:flex space-x-6 font-semibold text-gray-200">
            <a href="/admin" className="hover:text-red-500 transition-colors">Dashboard</a>
            <a href="/admin/products" className="hover:text-red-500 transition-colors">Sản phẩm</a>
            <a href="/admin/orders" className="hover:text-red-500 transition-colors">Đơn hàng</a>
            <a href="/admin/users" className="hover:text-red-500 transition-colors">Người dùng</a>
          </nav>

          {/* ✅ Hiển thị user nếu đã đăng nhập */}
          {!loading && (
            <div
              className="relative font-medium cursor-pointer flex items-center gap-4"
              onMouseEnter={() => setShowDropdown(true)}
              onMouseLeave={() => setShowDropdown(false)}
            >
              {user ? (
                <>
                  <span className="text-gray-200">
                    Xin chào,{" "}
                    <strong className="text-red-500">
                      {user.name || user.username}
                    </strong>
                  </span>

                  {showDropdown && (
                    <div className="absolute right-0 mt-3 w-64 bg-white text-black rounded-lg shadow-xl border border-gray-200 z-50 animate-fadeIn">
                      <div className="p-4 border-b bg-red-50 rounded-t-lg">
                        <p className="font-semibold text-gray-800">{user.name}</p>
                        <p className="text-sm text-gray-600">{user.email}</p>
                      </div>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 transition"
                      >
                        🚪 Đăng xuất
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex gap-4">
                  <a href="/admin/login" className="hover:text-red-500 transition">Đăng nhập</a>
                  <a href="/admin/register" className="hover:text-red-500 transition">Đăng ký</a>
                </div>
              )}
            </div>
          )}
        </header>

        <main className="flex-grow p-6 bg-black">
          <div className="bg-black rounded-xl shadow-lg p-6 min-h-[70vh]">
            {children}
          </div>
        </main>

        <footer className="bg-black text-gray-300 px-6 py-6 text-center shadow-inner">
          <span className="text-red-500 font-semibold">PUMA Admin Panel</span> © 2025
        </footer>
      </body>
    </html>
  );
}
