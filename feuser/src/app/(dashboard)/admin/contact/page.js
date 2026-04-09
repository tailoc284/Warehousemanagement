"use client";
import { useEffect, useState, useRef } from "react";
import {
  Mail,
  Phone,
  User,
  Loader2,
  MessageSquare,
  Trash2,
  Reply,
  X,
  Send,
} from "lucide-react";

export default function AdminContactPage() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [replyMessage, setReplyMessage] = useState("");
  const [sending, setSending] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    const fetchContacts = async () => {
      try {
        const res = await fetch(`${API_URL}/admin/contacts`);
        const text = await res.text();
        const data = text ? JSON.parse(text) : [];
        if (!Array.isArray(data)) throw new Error("Dữ liệu không hợp lệ");
        setContacts(data);
      } catch (err) {
        console.error("Lỗi tải contact:", err);
        setError("Không thể tải danh sách liên hệ 😢");
      } finally {
        setLoading(false);
      }
    };
    fetchContacts();
  }, [API_URL]);

  // 🗑️ Xóa liên hệ
  const handleDelete = async (id) => {
    if (!confirm("Bạn có chắc muốn xóa liên hệ này không?")) return;
    try {
      await fetch(`${API_URL}/admin/contacts/${id}`, { method: "DELETE" });
      setContacts((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      console.error("Lỗi khi xóa:", err);
      alert("Xóa thất bại!");
    }
  };

  // ✉️ Gửi phản hồi
  const handleReply = async () => {
    if (!replyMessage.trim()) return alert("Vui lòng nhập nội dung phản hồi!");
    setSending(true);
    try {
      await fetch(`${API_URL}/admin/contacts/${selected.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: replyMessage }),
      });
      alert("Đã gửi phản hồi!");
      setSelected(null);
      setReplyMessage("");
    } catch (err) {
      console.error("Lỗi khi gửi phản hồi:", err);
      alert("Không thể gửi phản hồi!");
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-10 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-red-100 p-3 rounded-xl">
            <MessageSquare size={30} className="text-red-600" />
          </div>
          <h1 className="text-4xl font-extrabold text-gray-800 tracking-tight">
            Danh sách liên hệ
          </h1>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64 text-gray-600">
            <Loader2 className="animate-spin mr-2" /> Đang tải dữ liệu...
          </div>
        ) : error ? (
          <p className="text-center text-red-500 text-lg">{error}</p>
        ) : contacts.length === 0 ? (
          <div className="text-center py-16">
            <MessageSquare size={60} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500 text-lg italic">
              Chưa có liên hệ nào được gửi 📨
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {contacts.map((c, i) => (
              <div
                key={c.id}
                className="group bg-white border border-gray-200 rounded-3xl p-6 shadow-sm hover:shadow-lg hover:border-red-200 transition-all duration-300"
              >
                {/* Header */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2 text-red-600 font-semibold text-lg">
                    <User size={18} /> {c.name}
                  </div>
                  <span className="text-gray-400 text-sm font-medium">
                    #{i + 1}
                  </span>
                </div>

                {/* Thông tin */}
                <div className="space-y-2 text-sm text-gray-700">
                  <p className="flex items-center gap-2">
                    <Mail size={16} className="text-blue-500" /> {c.email}
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone size={16} className="text-green-500" />{" "}
                    {c.phone || "Không có"}
                  </p>
                </div>

                {/* Nội dung */}
                <div className="mt-5 bg-gray-50 border border-gray-200 rounded-2xl p-4 text-gray-800 leading-relaxed text-sm shadow-inner">
                  {c.content}
                </div>

                {/* Footer */}
                <div className="flex justify-between items-center mt-5 text-xs text-gray-500">
                  <span>
                    {new Date(c.created_at).toLocaleString("vi-VN")}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelected(c)}
                      className="flex items-center gap-1 text-blue-600 hover:text-blue-800 transition"
                    >
                      <Reply size={14} /> Trả lời
                    </button>
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="flex items-center gap-1 text-red-500 hover:text-red-700 transition"
                    >
                      <Trash2 size={14} /> Xóa
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal trả lời */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
            <button
              onClick={() => setSelected(null)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
            >
              <X size={20} />
            </button>

            <h2 className="text-xl font-bold mb-4 text-gray-800">
              Trả lời liên hệ
            </h2>
            <p className="text-sm text-gray-600 mb-3">
              Gửi đến: <span className="font-medium">{selected.email}</span>
            </p>
            <textarea
              rows={4}
              className="w-full border rounded-xl p-3 text-sm focus:ring-2 focus:ring-red-400 outline-none"
              placeholder="Nhập nội dung phản hồi..."
              value={replyMessage}
              onChange={(e) => setReplyMessage(e.target.value)}
            />
            <div className="flex justify-end mt-4 gap-3">
              <button
                onClick={() => setSelected(null)}
                className="px-4 py-2 text-gray-500 hover:text-gray-700"
              >
                Hủy
              </button>
              <button
                onClick={handleReply}
                disabled={sending}
                className="bg-red-600 text-white px-4 py-2 rounded-xl hover:bg-red-700 flex items-center gap-1 disabled:opacity-50"
              >
                {sending ? (
                  <>
                    <Loader2 size={16} className="animate-spin" /> Đang gửi...
                  </>
                ) : (
                  <>
                    <Send size={16} /> Gửi phản hồi
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
