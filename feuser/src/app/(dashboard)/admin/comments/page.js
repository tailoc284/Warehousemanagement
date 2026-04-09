// app/admin/comments/page.js
"use client";

export default function AdminCommentsPage() {
  const comments = [
    {
      id: 1,
      user: "Nguyễn Văn A",
      content: "Sản phẩm đẹp quá, giao hàng nhanh!",
      post: "Giày PUMA RS-X – Bùng nổ mùa hè",
      date: "2025-08-20",
      status: "Đã duyệt",
    },
    {
      id: 2,
      user: "Trần Thị B",
      content: "Áo khoác hơi rộng, nhưng chất vải rất tốt.",
      post: "Top 5 outfit cực chất với áo PUMA",
      date: "2025-08-22",
      status: "Chờ duyệt",
    },
    {
      id: 3,
      user: "Phạm Văn C",
      content: "Mình mua giày size 42, đi rất vừa chân.",
      post: "Khám phá bộ sưu tập mới 2025",
      date: "2025-08-25",
      status: "Đã duyệt",
    },
  ];

  return (
    <div className="p-8 bg-[#f9f9f9] min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-black border-b-4 border-red-600 inline-block">
        Quản lý Bình luận
      </h1>

      {/* Bảng bình luận */}
      <div className="overflow-x-auto bg-white shadow rounded-lg">
        <table className="w-full text-left border-collapse">
          <thead className="bg-black text-white">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Người dùng</th>
              <th className="px-4 py-3">Nội dung</th>
              <th className="px-4 py-3">Bài viết</th>
              <th className="px-4 py-3">Ngày</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-center">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {comments.map((c, index) => (
              <tr key={c.id} className="border-b hover:bg-gray-100">
                <td className="px-4 py-3 text-black">{index + 1}</td>
                <td className="px-4 py-3 font-medium text-black">{c.user}</td>
                <td className="px-4 py-3 text-black">{c.content}</td>
                <td className="px-4 py-3 text-red-600">{c.post}</td>
                <td className="px-4 py-3 text-black">{c.date}</td>
                <td
                  className={`px-4 py-3 font-semibold ${
                    c.status === "Đã duyệt" ? "text-green-600" : "text-yellow-600"
                  }`}
                >
                  {c.status}
                </td>
                <td className="px-4 py-3 text-center space-x-3">
                  <button className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded">
                    Duyệt
                  </button>
                  <button className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded">
                    Xóa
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
