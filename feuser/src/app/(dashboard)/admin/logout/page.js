"use client";

export default function LogoutPage() {
  // Dữ liệu ảo mô phỏng quá trình đăng xuất
  const fakeUser = {
    id: 1,
    name: "Nguyễn Văn A",
    email: "nguyenvana@example.com",
    role: "Khách hàng",
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-900 text-white">
      <div className="bg-gray-800 p-8 rounded-xl shadow-lg text-center">
        <h1 className="text-3xl font-bold mb-4">Đăng xuất thành công</h1>
        <p className="mb-2">Cảm ơn bạn đã ghé thăm, {fakeUser.name} 👋</p>
        <p className="text-sm text-gray-400 mb-6">
          Email: {fakeUser.email} | Vai trò: {fakeUser.role}
        </p>
        <a
          href="/login"
          className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg"
        >
          Đăng nhập lại
        </a>
      </div>
    </div>
  );
}
