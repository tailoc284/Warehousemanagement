// app/admin/feedback/page.js
"use client";

export default function AdminFeedbackPage() {
  const feedbacks = [
    {
      id: 1,
      user: "Nguyễn Văn A",
      email: "vana@example.com",
      message: "Website rất đẹp và dễ sử dụng!",
      date: "2025-08-20",
    },
    {
      id: 2,
      user: "Trần Thị B",
      email: "thib@example.com",
      message: "Mình muốn góp ý thêm tính năng lọc sản phẩm.",
      date: "2025-08-22",
    },
    {
      id: 3,
      user: "Phạm Văn C",
      email: "phamc@example.com",
      message: "Giao diện admin rất chuyên nghiệp 👍",
      date: "2025-08-25",
    },
  ];

  return (
    <div className="p-8 bg-[#f9f9f9] min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-black border-b-4 border-red-600 inline-block">
        Quản lý Feedback
      </h1>

      {/* Bảng Feedback */}
      <div className="overflow-x-auto bg-white shadow rounded-lg">
        <table className="w-full text-left border-collapse">
          <thead className="bg-black text-white">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Người dùng</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Nội dung</th>
              <th className="px-4 py-3">Ngày</th>
              <th className="px-4 py-3 text-center">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {feedbacks.map((f, index) => (
              <tr key={f.id} className="border-b hover:bg-gray-100">
                <td className="px-4 py-3 text-black">{index + 1}</td>
                <td className="px-4 py-3 font-medium text-black">{f.user}</td>
                <td className="px-4 py-3 text-black">{f.email}</td>
                <td className="px-4 py-3 text-black">{f.message}</td>
                <td className="px-4 py-3 text-black">{f.date}</td>
                <td className="px-4 py-3 text-center space-x-3">
                  <button className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded">
                    Xóa
                  </button>
                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded">
                    Trả lời
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
