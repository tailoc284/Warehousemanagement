'use client';
import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { PlusCircle, Trash2, Package, Pencil, Eye, Search } from "lucide-react";

export default function AdminProductList() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]); // danh mục từ sản phẩm
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [keyword, setKeyword] = useState("");
  const [categoryFilter, setCategoryFilter] = useState(""); // lưu ID
  const [statusFilter, setStatusFilter] = useState("");

  const API_URL = "http://127.0.0.1:8000/api/admin/product";

  // Lấy sản phẩm
  const fetchProducts = async (page = 1) => {
    setLoading(true);
    try {
      const params = {
        page,
        keyword,
        category: categoryFilter,
        status: statusFilter,
      };
      const res = await axios.get(API_URL, { params });

      if (res.data?.data) {
        const productData = res.data.data.data || res.data.data;
        setProducts(productData);
        setLastPage(res.data.data?.last_page || 1);

        // Lấy danh mục duy nhất từ sản phẩm: array {id, name}
        const uniqueCategoriesMap = {};
        productData.forEach((p) => {
          if (p.category && p.category_name) {
            uniqueCategoriesMap[p.category] = p.category_name;
          }
        });
        const uniqueCategories = Object.entries(uniqueCategoriesMap).map(
          ([id, name]) => ({ id, name })
        );
        setCategories(uniqueCategories);
      } else {
        setProducts([]);
        setCategories([]);
      }
    } catch (err) {
      console.error(err);
      setMessage("❌ Không thể tải danh sách sản phẩm");
    } finally {
      setLoading(false);
    }
  };

  // Xóa sản phẩm
  const deleteProduct = async (id) => {
    if (!confirm("Bạn có chắc muốn xóa sản phẩm này không?")) return;
    try {
      await axios.delete(`${API_URL}/${id}`);
      alert("🗑️ Xóa thành công!");
      fetchProducts(currentPage);
    } catch (err) {
      console.error(err);
      alert("❌ Lỗi khi xóa sản phẩm!");
    }
  };

  useEffect(() => {
    fetchProducts(currentPage);
  }, [currentPage]);

  // Khi thay đổi filter hoặc keyword, load lại trang 1
  useEffect(() => {
    setCurrentPage(1);
    fetchProducts(1);
  }, [keyword, categoryFilter, statusFilter]);

  const handlePageChange = (page) => {
    if (page > 0 && page <= lastPage) setCurrentPage(page);
  };

  return (
    <div className="p-8 bg-[#fdfdfd] min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between md:items-center mb-8 border-b pb-4 gap-4">
        <h1 className="text-3xl font-bold text-red-600 flex items-center gap-2">
          <Package size={28} /> Danh sách sản phẩm
        </h1>

        <div className="flex flex-wrap items-center gap-3">
          {/* Tìm kiếm */}
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-800">Tìm kiếm:</span>
            <div className="relative">
              <Search size={18} className="absolute left-3 top-2.5 text-black" />
              <input
                type="text"
                placeholder="Nhập tên sản phẩm..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="pl-9 pr-4 py-2 border rounded-xl focus:ring-2 focus:ring-red-500 focus:outline-none text-black"
              />
            </div>
          </div>

          {/* Lọc danh mục */}
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-800">Danh mục:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="border px-3 py-2 rounded-xl focus:ring-2 focus:ring-red-500 focus:outline-none"
            >
              <option value="">Tất cả</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Lọc trạng thái */}
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-800">Trạng thái:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border px-3 py-2 rounded-xl focus:ring-2 focus:ring-red-500 focus:outline-none"
            >
              <option value="">Tất cả</option>
              <option value="1">Còn hàng</option>
              <option value="0">Hết hàng</option>
            </select>
          </div>

          {/* Nút thêm */}
          <Link
            href="/admin/products/add"
            className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-500 text-white px-5 py-2.5 rounded-xl shadow-md hover:shadow-xl hover:scale-105 transition duration-300"
          >
            <PlusCircle size={18} /> Thêm sản phẩm
          </Link>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <p className="text-gray-500 text-center py-10 animate-pulse">
          Đang tải dữ liệu...
        </p>
      ) : message ? (
        <p className="text-red-500 text-center py-10">{message}</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl shadow-md border border-gray-200">
          <table className="min-w-full bg-white text-sm">
            <thead className="bg-black text-white uppercase text-xs tracking-wider">
              <tr>
                <th className="px-4 py-3 text-left">ID</th>
                <th className="px-4 py-3 text-left">Ảnh</th>
                <th className="px-4 py-3 text-left">Tên sản phẩm</th>
                <th className="px-4 py-3 text-left">Giá</th>
                <th className="px-4 py-3 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {products.length > 0 ? (
                products.map((p) => (
                  <tr key={p.id} className="border-b hover:bg-gray-50 transition duration-200">
                    <td className="px-4 py-3 font-semibold text-gray-600">{p.id}</td>
                    <td className="px-4 py-3">
                      <img
                        src={
                          p.thumbnail
                            ? p.thumbnail.startsWith("uploads/")
                              ? `http://127.0.0.1:8000/storage/${p.thumbnail}`
                              : p.thumbnail.startsWith("storage/")
                              ? `http://127.0.0.1:8000/${p.thumbnail}`
                              : p.thumbnail_url
                            : "/no-image.png"
                        }
                        alt={p.name}
                        className="w-16 h-16 object-cover rounded-lg border border-gray-200 shadow-sm"
                      />
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-800">{p.name}</td>
                    <td className="px-4 py-3 text-red-600 font-semibold">
                      {Number(p.price_buy).toLocaleString("vi-VN")}₫
                    </td>
                    <td className="px-4 py-3 text-center flex items-center justify-center gap-2 flex-wrap">
                      <Link
                        href={`/admin/products/view/${p.id}`}
                        className="inline-flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-sm shadow transition"
                      >
                        <Eye size={16} /> Hiển thị
                      </Link>

                      <Link
                        href={`/admin/products/edit/${p.id}`}
                        className="inline-flex items-center gap-1 bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1.5 rounded-lg text-sm shadow transition"
                      >
                        <Pencil size={16} /> Sửa
                      </Link>

                      <button
                        onClick={() => deleteProduct(p.id)}
                        className="inline-flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-sm shadow transition"
                      >
                        <Trash2 size={16} /> Xóa
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-gray-500 font-medium">
                    Không có sản phẩm nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {!loading && products.length > 0 && (
        <div className="flex justify-center items-center gap-2 mt-8">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={`px-4 py-2 rounded-lg font-semibold ${
              currentPage === 1 ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-red-600 text-white hover:bg-red-700"
            }`}
          >
            ← Trước
          </button>

          {[...Array(lastPage)].map((_, i) => (
            <button
              key={i}
              onClick={() => handlePageChange(i + 1)}
              className={`px-3 py-2 rounded-lg font-semibold transition ${
                currentPage === i + 1 ? "bg-red-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {i + 1}
            </button>
          ))}

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === lastPage}
            className={`px-4 py-2 rounded-lg font-semibold ${
              currentPage === lastPage ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-red-600 text-white hover:bg-red-700"
            }`}
          >
            Sau →
          </button>
        </div>
      )}
    </div>
  );
}
