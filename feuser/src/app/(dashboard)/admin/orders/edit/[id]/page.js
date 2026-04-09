"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function OrderEditPage() {
  const { id } = useParams();
  const router = useRouter();

  const [form, setForm] = useState({
    user_id: 1,
    name: "",
    email: "",
    phone: "",
    address: "",
    note: "",
    status: 1,
  });
  const [loading, setLoading] = useState(false);

  // Lấy dữ liệu order
  useEffect(() => {
    fetch(`http://127.0.0.1:8000/api/order/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.status && data.data) {
          setForm({
            user_id: data.data.user_id ?? 1,
            name: data.data.name ?? "",
            email: data.data.email ?? "",
            phone: data.data.phone ?? "",
            address: data.data.address ?? "",
            note: data.data.note ?? "",
            status: data.data.status ?? 1,
          });
        } else {
          alert(data.message || "Không tìm thấy đơn hàng");
        }
      })
      .catch((err) => console.error("Lỗi load order:", err));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Chỉ gửi các field có trong $fillable
    const payload = {
      user_id: form.user_id,
      name: form.name,
      email: form.email,
      phone: form.phone,
      address: form.address,
      note: form.note,
      status: form.status,
    };

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/order/${id}`, {
        method: "PATCH", // PATCH tương thích Laravel update
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.status) {
        console.error("Server response:", data);
        const message =
          data.message ||
          "Cập nhật thất bại! Kiểm tra console để biết lỗi chi tiết.";
        alert(`❌ ${message}`);
        setLoading(false);
        return;
      }

      alert("✅ Cập nhật đơn hàng thành công!");
      router.push("/admin/orders");
    } catch (err) {
      console.error("Lỗi cập nhật:", err);
      alert("❌ Lỗi server, xem console để biết chi tiết!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 flex justify-center">
      <div className="bg-white shadow-lg rounded-2xl w-full max-w-2xl p-8">
        <h1 className="text-2xl font-bold mb-6 text-gray-800">
          ✏️ Sửa đơn hàng #{id}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Tên khách hàng
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border px-4 py-2 rounded-lg text-black focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full border px-4 py-2 rounded-lg text-black focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Số điện thoại
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full border px-4 py-2 rounded-lg text-black focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Địa chỉ
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full border px-4 py-2 rounded-lg text-black focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          {/* Note */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Ghi chú
            </label>
            <textarea
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              className="w-full border px-4 py-2 rounded-lg text-black focus:ring-2 focus:ring-blue-500 outline-none"
              rows={3}
            ></textarea>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Trạng thái
            </label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: parseInt(e.target.value) })
              }
              className="w-full border px-4 py-2 rounded-lg text-black focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value={1}>Hoạt động</option>
              <option value={0}>Không hoạt động</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full ${
              loading ? "bg-gray-400" : "bg-green-600 hover:bg-green-700"
            } text-white py-2 rounded-lg font-semibold transition`}
          >
            {loading ? "Đang lưu..." : "💾 Lưu thay đổi"}
          </button>
        </form>
      </div>
    </div>
  );
}
