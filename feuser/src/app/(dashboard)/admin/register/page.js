"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminRegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    username: "",
    phone: "",
    email: "",
    password: "",
    password_confirmation: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:8000/api/admin/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Đăng ký thất bại!");

      setSuccess("Tạo tài khoản admin thành công! Hãy đăng nhập ngay.");
      setTimeout(() => router.push("/admin/login"), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center px-4">
      <div className="bg-gray-800 p-8 rounded-2xl shadow-2xl w-full max-w-lg border border-gray-700">
        <h2 className="text-3xl font-bold text-center text-white mb-6">
          🧑‍💼 Đăng ký Admin
        </h2>

        {error && (
          <div className="bg-red-500/20 text-red-400 p-3 rounded-lg mb-4 text-sm text-center">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-500/20 text-green-400 p-3 rounded-lg mb-4 text-sm text-center">
            {success}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <input
              name="name"
              placeholder="Họ tên"
              onChange={handleChange}
              required
              className="p-3 bg-gray-700 text-white rounded-xl border border-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none"
            />
            <input
              name="username"
              placeholder="Tên đăng nhập"
              onChange={handleChange}
              required
              className="p-3 bg-gray-700 text-white rounded-xl border border-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              name="phone"
              placeholder="Số điện thoại"
              onChange={handleChange}
              required
              className="p-3 bg-gray-700 text-white rounded-xl border border-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none"
            />
            <input
              name="email"
              type="email"
              placeholder="Email"
              onChange={handleChange}
              required
              className="p-3 bg-gray-700 text-white rounded-xl border border-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              name="password"
              type="password"
              placeholder="Mật khẩu"
              onChange={handleChange}
              required
              className="p-3 bg-gray-700 text-white rounded-xl border border-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none"
            />
            <input
              name="password_confirmation"
              type="password"
              placeholder="Nhập lại mật khẩu"
              onChange={handleChange}
              required
              className="p-3 bg-gray-700 text-white rounded-xl border border-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold transition-all duration-200 disabled:opacity-50"
          >
            {loading ? "Đang tạo tài khoản..." : "Đăng ký"}
          </button>
        </form>

        <p className="text-center text-gray-400 text-sm mt-5">
          Đã có tài khoản?{" "}
          <a
            href="/admin/login"
            className="text-indigo-400 hover:underline font-medium"
          >
            Đăng nhập ngay
          </a>
        </p>
      </div>
    </div>
  );
}
