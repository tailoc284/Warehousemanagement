"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function OrderDetailAdmin() {
  const [orderDetails, setOrderDetails] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/orderdetails")
      .then((res) => res.json())
      .then((data) => {
        if (data.status) setOrderDetails(data.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Lỗi khi tải dữ liệu:", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen flex bg-gray-100 font-sans">
      {/* Sidebar */}
      <aside className="w-1/4 bg-gradient-to-b from-black to-red-900 text-white p-6 shadow-2xl rounded-r-3xl">
        <h2 className="text-3xl font-extrabold mb-10 text-center text-red-400 tracking-wide">
          Admin Panel
        </h2>
        <ul className="space-y-3 text-lg">
          <li>
            <Link
              href="/admin"
              className="block px-4 py-2 rounded-lg hover:bg-red-600 transition-all duration-200"
            >
              🏠 Dashboard
            </Link>
          </li>
          <li>
            <Link
              href="/admin/orders"
              className="block px-4 py-2 rounded-lg hover:bg-red-600 transition-all duration-200"
            >
              🧾 Orders
            </Link>
          </li>
          <li>
            <Link
              href="/admin/orderdetail"
              className="block px-4 py-2 rounded-lg bg-red-600 font-semibold shadow-md"
            >
              📦 Order Details
            </Link>
          </li>
          <li>
            <Link
              href="/admin/products"
              className="block px-4 py-2 rounded-lg hover:bg-red-600 transition-all duration-200"
            >
              🛍 Products
            </Link>
          </li>
        </ul>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-10">
        <h1 className="text-4xl font-extrabold text-gray-800 mb-8 border-b-4 border-red-600 inline-block pb-2">
          📋 Chi tiết đơn hàng
        </h1>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
            <p className="ml-4 text-gray-600 text-lg">Đang tải dữ liệu...</p>
          </div>
        ) : (
          <div className="overflow-x-auto mt-6">
            <table className="min-w-full bg-white rounded-2xl shadow-lg overflow-hidden">
              <thead>
                <tr className="bg-gradient-to-r from-red-600 to-red-500 text-white uppercase text-sm tracking-wider">
                  <th className="p-4 text-left">ID</th>
                  <th className="p-4 text-left">Mã Đơn</th>
                  <th className="p-4 text-left">Sản phẩm</th>
                  <th className="p-4 text-center">Số lượng</th>
                  <th className="p-4 text-right">Giá</th>
                  <th className="p-4 text-right">Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {orderDetails.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="p-6 text-center text-gray-500 italic"
                    >
                      Không có dữ liệu đơn hàng
                    </td>
                  </tr>
                ) : (
                  orderDetails.map((item, index) => (
                    <tr
                      key={item.id}
                      className={`${
                        index % 2 === 0 ? "bg-gray-50" : "bg-white"
                      } hover:bg-red-50 transition-all duration-200`}
                    >
                      <td className="p-4 font-semibold text-gray-800">
                        {item.id}
                      </td>
                      {/* 🔹 Mã đơn màu đen đậm dễ đọc */}
                      <td className="p-4 font-semibold text-gray-900">
                        {item.order_id}
                      </td>
                      <td className="p-4 text-gray-700">
                        {item.product?.name || item.product_id}
                      </td>
                      <td className="p-4 text-center text-gray-800">
                        {item.qty}
                      </td>
                      <td className="p-4 text-right text-green-700 font-medium">
                        {Number(item.price).toLocaleString("vi-VN")}₫
                      </td>
                      <td className="p-4 text-right text-red-600 font-bold">
                        {Number(item.amount).toLocaleString("vi-VN")}₫
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
