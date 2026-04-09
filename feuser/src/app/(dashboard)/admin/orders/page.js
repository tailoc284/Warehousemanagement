"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Pencil, Trash2, PlusCircle } from "lucide-react";
import "@/app/globals.css";

const API_URL = "http://127.0.0.1:8000/api/order";

export default function OrderList() {
  const [orders, setOrders] = useState([]);

  const fetchOrders = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      if (data.status) setOrders(data.data);
    } catch (err) {
      console.error("API Error:", err);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Bạn có chắc muốn xóa order này?")) return;
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.status) fetchOrders();
      else alert("Xóa thất bại!");
    } catch (err) {
      console.error(err);
      alert("Lỗi khi xóa order!");
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-orange-500 to-yellow-500 bg-clip-text text-transparent flex items-center gap-2">
          📦 Quản Lý Đơn Hàng
        </h2>
        <Link
          href="/admin/orders/add"
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg shadow hover:bg-green-700 transition"
        >
          <PlusCircle size={18} /> Thêm Order
        </Link>
      </div>

      <div className="overflow-x-auto bg-white rounded-xl shadow-lg">
        <table className="min-w-full text-sm text-gray-700">
          <thead className="bg-orange-100 text-orange-800 uppercase">
            <tr>
              <th className="px-4 py-3 text-left">ID</th>
              <th className="px-4 py-3 text-left">User ID</th>
              <th className="px-4 py-3 text-left">Tên khách</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">SĐT</th>
              <th className="px-4 py-3 text-left">Địa chỉ</th>
              <th className="px-4 py-3 text-center">Trạng thái</th>
              <th className="px-4 py-3 text-center">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order, index) => (
              <tr
                key={order.id}
                className={`border-b hover:bg-orange-50 transition ${
                  index % 2 === 0 ? "bg-white" : "bg-gray-50"
                }`}
              >
                <td className="px-4 py-3">{order.id}</td>
                <td className="px-4 py-3">{order.user_id}</td>
                <td className="px-4 py-3 font-medium">{order.name}</td>
                <td className="px-4 py-3 text-gray-500">{order.email}</td>
                <td className="px-4 py-3">{order.phone}</td>
                <td className="px-4 py-3">{order.address}</td>
                <td className="px-4 py-3 text-center">
                  {Number(order.status) === 1 ? (
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                      Hoạt động
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                      Tạm ngưng
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 flex justify-center gap-2">
                  <Link
                    href={`/admin/orders/edit/${order.id}`}
                    className="flex items-center gap-1 bg-yellow-500 text-white px-3 py-1 rounded-lg shadow hover:bg-yellow-600 transition"
                  >
                    <Pencil size={16} /> Sửa
                  </Link>
                  <button
                    onClick={() => handleDelete(order.id)}
                    className="flex items-center gap-1 bg-red-600 text-white px-3 py-1 rounded-lg shadow hover:bg-red-700 transition"
                  >
                    <Trash2 size={16} /> Xóa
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
