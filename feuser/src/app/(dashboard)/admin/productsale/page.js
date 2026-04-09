"use client";
import React, { useEffect, useState } from "react";
import Papa from "papaparse";

export default function ProductSalePage() {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage] = useState(5);

  const [newSale, setNewSale] = useState({
    product_id: "",
    price_sale: "",
    date_begin: "",
    date_end: "",
    image: null,
  });

  // Lấy token admin
  useEffect(() => {
    const t = typeof window !== "undefined" ? localStorage.getItem("adminToken") : null;
    setToken(t);
  }, []);

  // Fetch sản phẩm & khuyến mãi
  useEffect(() => {
    if (!token) return;

    const fetchSales = async () => {
      setLoading(true);
      try {
        const res = await fetch("http://localhost:8000/api/productsale", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const json = await res.json();
        setSales(Array.isArray(json.data?.data) ? json.data.data : []);
      } catch (err) {
        console.error(err);
        setSales([]);
      } finally {
        setLoading(false);
      }
    };

    const fetchProducts = async () => {
      try {
        const res = await fetch("http://localhost:8000/api/product", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        // Fix: đảm bảo là mảng
        setProducts(Array.isArray(json.data) ? json.data : []);
      } catch (err) {
        console.error(err);
        setProducts([]);
      }
    };

    fetchSales();
    fetchProducts();
  }, [token]);

  // Thêm khuyến mãi
  const handleAddSale = async () => {
    if (!newSale.product_id || !newSale.price_sale || !newSale.date_begin || !newSale.date_end) {
      return alert("Vui lòng nhập đầy đủ thông tin!");
    }

    const formData = new FormData();
    formData.append("product_id", newSale.product_id);
    formData.append("price_sale", newSale.price_sale);
    formData.append("date_begin", newSale.date_begin);
    formData.append("date_end", newSale.date_end);
    if (newSale.image) formData.append("image", newSale.image);

    try {
      const res = await fetch("http://localhost:8000/api/productsale", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const json = await res.json();
      if (json.status) {
        alert("Thêm khuyến mãi thành công!");
        setSales([json.data, ...sales]);
        setNewSale({ product_id: "", price_sale: "", date_begin: "", date_end: "", image: null });
      } else {
        alert("Thêm thất bại: " + json.message);
      }
    } catch (err) {
      console.error(err);
      alert("Có lỗi xảy ra!");
    }
  };

  // Import CSV
  const handleImport = (file) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        for (const row of results.data) {
          await fetch("http://localhost:8000/api/productsale", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify(row),
          });
        }
        alert("Import CSV thành công!");
      },
    });
  };

  // Filter + Pagination
  const filtered = sales.filter((item) =>
    item.product?.name?.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.ceil(filtered.length / perPage);
  const displayed = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="p-6 bg-gray-900 min-h-screen text-white">
      <div className="bg-black shadow-xl rounded-lg p-6">
        <h1 className="text-3xl font-bold text-red-600 mb-6 border-b border-red-600 pb-3">
          🏷️ Quản lý khuyến mãi
        </h1>

        {/* Form thêm khuyến mãi */}
        <div className="mb-6 flex flex-wrap gap-4 items-end">
          <select
            className="px-3 py-2 rounded border border-gray-700 bg-gray-800 focus:outline-none"
            value={newSale.product_id}
            onChange={(e) => setNewSale({ ...newSale, product_id: e.target.value })}
          >
            <option value="">Chọn sản phẩm</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Giá khuyến mãi"
            value={newSale.price_sale}
            onChange={(e) => setNewSale({ ...newSale, price_sale: e.target.value })}
            className="px-3 py-2 rounded border border-gray-700 bg-gray-800 focus:outline-none w-36"
          />
          <input
            type="date"
            value={newSale.date_begin}
            onChange={(e) => setNewSale({ ...newSale, date_begin: e.target.value })}
            className="px-3 py-2 rounded border border-gray-700 bg-gray-800 focus:outline-none"
          />
          <input
            type="date"
            value={newSale.date_end}
            onChange={(e) => setNewSale({ ...newSale, date_end: e.target.value })}
            className="px-3 py-2 rounded border border-gray-700 bg-gray-800 focus:outline-none"
          />
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setNewSale({ ...newSale, image: e.target.files[0] })}
            className="px-2 py-1 rounded bg-gray-200 text-black"
          />
          <button
            onClick={handleAddSale}
            className="bg-red-600 px-4 py-2 rounded hover:bg-red-700 transition"
          >
            Thêm khuyến mãi
          </button>

          <input
            type="file"
            accept=".csv"
            onChange={(e) => handleImport(e.target.files[0])}
            className="text-black px-2 py-1 rounded bg-gray-200"
          />
        </div>

        {/* Tìm kiếm */}
        <input
          type="text"
          placeholder="Tìm kiếm sản phẩm..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-3 py-2 mb-4 rounded border border-gray-700 bg-gray-800 focus:outline-none"
        />

        {/* Bảng khuyến mãi */}
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-700">
            <thead className="bg-gray-800 text-red-500">
              <tr>
                <th className="border p-3">#</th>
                <th className="border p-3 text-left">Sản phẩm</th>
                <th className="border p-3 text-center">Ảnh</th>
                <th className="border p-3 text-center">Giá khuyến mãi</th>
                <th className="border p-3 text-center">Bắt đầu</th>
                <th className="border p-3 text-center">Kết thúc</th>
                <th className="border p-3 text-center">Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center p-3 text-gray-400">
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : displayed.length > 0 ? (
                displayed.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-gray-800 transition">
                    <td className="border p-3 text-red-400">{idx + 1 + (page - 1) * perPage}</td>
                    <td className="border p-3">{item.product?.name || "N/A"}</td>
                    <td className="border p-3 text-center">
                      {item.image ? (
                        <img
                          src={`http://localhost:8000/storage/${item.image}`}
                          alt="Khuyến mãi"
                          className="w-16 h-16 object-cover mx-auto rounded"
                        />
                      ) : (
                        <span className="text-gray-400">Chưa có</span>
                      )}
                    </td>
                    <td className="border p-3 text-center">
                      {Number(item.price_sale).toLocaleString("vi-VN")}₫
                    </td>
                    <td className="border p-3 text-center">{item.date_begin}</td>
                    <td className="border p-3 text-center">{item.date_end}</td>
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
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center p-3 text-gray-500">
                    Không có dữ liệu
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center mt-4 gap-2">
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`px-3 py-1 rounded ${page === i + 1 ? "bg-red-600" : "bg-gray-700"}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
