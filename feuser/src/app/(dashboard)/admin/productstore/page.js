"use client";
import React, { useEffect, useState, useCallback } from "react";

// URL cơ sở của API
const API_BASE_URL = "http://localhost:8000/api";

export default function ProductStorePage() {
  // State quản lý dữ liệu và UI
  const [productStores, setProductStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage] = useState(5);
  // Thêm state cho tổng số lượng bản ghi (từ API)
  const [totalRecords, setTotalRecords] = useState(0); 

  // Form thêm kho
  const [newProductId, setNewProductId] = useState("");
  const [newQty, setNewQty] = useState(""); // Dùng string để input hoạt động linh hoạt hơn
  const [newPrice, setNewPrice] = useState(""); // Dùng string
  const [isAdding, setIsAdding] = useState(false); // Trạng thái thêm kho

  // Lấy token admin
  useEffect(() => {
    const t = typeof window !== "undefined" ? localStorage.getItem("adminToken") : null;
    setToken(t);
  }, []);

  // Hàm Fetch sản phẩm chính (Server-side Search & Pagination)
  const fetchProductStore = useCallback(async (t) => {
    if (!t) return;

    setLoading(true);
    // Bổ sung page, perPage và search vào URL API
    const url = `${API_BASE_URL}/productstore?page=${page}&per_page=${perPage}&search=${search}`;

    try {
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${t}` },
      });

      if (res.status === 401) {
        console.error("Unauthorized! Token invalid or expired");
        alert("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
        return;
      }
      
      const json = await res.json();
      
      if (json.status === true) {
        // API thực tế thường trả về data và meta (pagination info)
        setProductStores(json.data.data || []);
        // Giả định API trả về tổng số bản ghi trong json.data.total
        setTotalRecords(json.data.total || 0); 
      } else {
        console.error("API response status is false:", json.message);
      }
    } catch (error) {
      console.error("Error fetching product store:", error);
      alert("Lỗi kết nối hoặc tải dữ liệu!");
    } finally {
      setLoading(false);
    }
  }, [page, perPage, search]); // Dependency array bao gồm page và search

  // Lắng nghe thay đổi của token, page, và search để fetch lại dữ liệu
  useEffect(() => {
    if (token) {
      fetchProductStore(token);
    }
  }, [token, page, search, fetchProductStore]);


  // Handle thêm kho (Sử dụng API POST thực tế)
  const handleAddProduct = async () => {
    const qty = parseInt(newQty);
    const price = parseFloat(newPrice);

    if (!newProductId || isNaN(qty) || qty <= 0 || isNaN(price) || price <= 0) {
      alert("Vui lòng nhập đầy đủ và chính xác ID sản phẩm, Số lượng (>0) và Giá nhập (>0).");
      return;
    }
    if (!token) {
        alert("Không tìm thấy Token. Vui lòng đăng nhập lại.");
        return;
    }

    setIsAdding(true);

    try {
      const res = await fetch(`${API_BASE_URL}/productstore`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          product_id: newProductId, // Đảm bảo backend nhận là product_id
          qty: qty,
          price_root: price,
        }),
      });

      const json = await res.json();
      
      if (res.ok && json.status === true) {
        alert("✅ Thêm kho thành công!");
        // Reset form
        setNewProductId("");
        setNewQty("");
        setNewPrice("");
        // Sau khi thêm, refresh lại danh sách để thấy bản ghi mới
        fetchProductStore(token); 
      } else {
        // Xử lý lỗi từ server (ví dụ: ID sản phẩm không tồn tại)
        const errorMessage = json.message || "Đã xảy ra lỗi khi thêm kho.";
        alert(`❌ Lỗi: ${errorMessage}`);
      }
    } catch (error) {
      console.error("Error adding product store:", error);
      alert("❌ Lỗi mạng hoặc kết nối server.");
    } finally {
      setIsAdding(false);
    }
  };

  // Tính toán phân trang dựa trên totalRecords từ API
  const totalPages = Math.ceil(totalRecords / perPage);

  const handleSearchChange = (e) => {
    // Khi tìm kiếm, reset về trang 1
    setPage(1); 
    setSearch(e.target.value);
  }

  // Chức năng chuyển trang
  const goToPage = (p) => {
    if (p >= 1 && p <= totalPages) {
      setPage(p);
    }
  }

  return (
    <div className="p-6 bg-gray-900 min-h-screen text-white">
      <div className="bg-black shadow-lg rounded-lg p-6">
        <h1 className="text-3xl font-bold text-red-600 mb-6 border-b border-red-600 pb-3">
          📦 Quản lý kho sản phẩm (Server-side)
        </h1>

        {/* Form thêm kho */}
        <div className="mb-6 flex flex-wrap gap-4 items-end">
          <input
            type="text"
            placeholder="ID sản phẩm (Ví dụ: 101)"
            value={newProductId}
            onChange={(e) => setNewProductId(e.target.value)}
            disabled={isAdding}
            className="px-3 py-2 rounded border border-gray-700 bg-gray-800 focus:outline-none disabled:opacity-50"
          />
          <input
            type="number"
            placeholder="Số lượng"
            value={newQty}
            onChange={(e) => setNewQty(e.target.value)}
            disabled={isAdding}
            className="px-3 py-2 rounded border border-gray-700 bg-gray-800 focus:outline-none w-24 disabled:opacity-50"
          />
          <input
            type="number"
            placeholder="Giá nhập"
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
            disabled={isAdding}
            className="px-3 py-2 rounded border border-gray-700 bg-gray-800 focus:outline-none w-36 disabled:opacity-50"
          />
          <button
            onClick={handleAddProduct}
            disabled={isAdding}
            className="bg-red-600 px-4 py-2 rounded hover:bg-red-700 transition disabled:bg-red-900"
          >
            {isAdding ? "Đang xử lý..." : "Thêm kho"}
          </button>
          <button
            className="bg-gray-700 px-4 py-2 rounded hover:bg-gray-600 transition"
          >
            Import CSV (Chưa triển khai)
          </button>
        </div>

        {/* Tìm kiếm */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Tìm kiếm sản phẩm theo tên..."
            value={search}
            onChange={handleSearchChange}
            className="w-full px-3 py-2 rounded border border-gray-700 bg-gray-800 focus:outline-none"
          />
        </div>
        
        {/* Thông báo tổng số bản ghi */}
        <p className="mb-4 text-sm text-gray-400">
            Tổng cộng: {totalRecords.toLocaleString()} bản ghi.
        </p>

        {/* Bảng kho */}
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-700">
            <thead className="bg-gray-800 text-red-500">
              <tr>
                <th className="border p-3">#</th>
                <th className="border p-3 text-left">Tên sản phẩm</th>
                <th className="border p-3 text-center">Giá nhập</th>
                <th className="border p-3 text-center">Số lượng</th>
                <th className="border p-3 text-center">Trạng thái</th>
                {/* Thêm cột Action */}
                <th className="border p-3 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center p-3 text-gray-400">
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : productStores.length > 0 ? (
                productStores.map((item, index) => (
                  <tr key={item.id} className="hover:bg-gray-800 transition">
                    <td className="border p-3 text-red-400">{(page - 1) * perPage + index + 1}</td>
                    <td className="border p-3">{item.product?.name || `Sản phẩm #${item.product_id || 'N/A'}`}</td>
                    <td className="border p-3 text-center">{item.price_root.toLocaleString("vi-VN")}₫</td>
                    <td className="border p-3 text-center">{item.qty}</td>
                    <td className="border p-3 text-center">
                      {item.status === 1 ? (
                        <span className="px-3 py-1 rounded text-sm bg-green-600 text-white">
                          Hiển thị
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded text-sm bg-red-600 text-white">
                          Ẩn
                        </span>
                      )}
                    </td>
                    <td className="border p-3 text-center">
                        <button className="text-blue-400 hover:text-blue-300 mr-2">Sửa</button>
                        <button className="text-red-400 hover:text-red-300">Xóa</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center p-3 text-gray-500">
                    Không có dữ liệu
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center mt-4 gap-2">
            {/* Nút Previous */}
            <button
                onClick={() => goToPage(page - 1)}
                disabled={page === 1}
                className="px-3 py-1 rounded bg-gray-700 disabled:opacity-50 hover:bg-gray-600"
            >
                &larr;
            </button>

            {/* Các nút số trang */}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => goToPage(p)}
                className={`px-3 py-1 rounded ${
                  page === p ? "bg-red-600" : "bg-gray-700 hover:bg-gray-600"
                }`}
              >
                {p}
              </button>
            ))}

            {/* Nút Next */}
            <button
                onClick={() => goToPage(page + 1)}
                disabled={page === totalPages || totalPages === 0}
                className="px-3 py-1 rounded bg-gray-700 disabled:opacity-50 hover:bg-gray-600"
            >
                &rarr;
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
