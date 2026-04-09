'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

export default function EditBannerPage() {
  const { id } = useParams();
  const router = useRouter();
  const [formData, setFormData] = useState({ name: '', image: null, link: '', status: 1 });
  const [previewImage, setPreviewImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBanner = async () => {
      try {
        const res = await fetch(`http://127.0.0.1:8000/api/banner/${id}`);
        if (!res.ok) throw new Error('Không tìm thấy banner');
        const data = await res.json();
        const banner = data.data;
        setFormData({ name: banner.name, image: null, link: banner.link || '', status: banner.status });
        setPreviewImage(banner.image);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchBanner();
  }, [id]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, image: file });
      const reader = new FileReader();
      reader.onloadend = () => setPreviewImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const dataToSend = new FormData();
    dataToSend.append('name', formData.name);
    dataToSend.append('link', formData.link || '');
    dataToSend.append('status', formData.status);
    if (formData.image) dataToSend.append('image', formData.image);

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/banner/${id}`, { method: 'POST', body: dataToSend });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Cập nhật thất bại');
      alert('Cập nhật banner thành công!');
      router.push('/admin/banners');
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p className="p-8 text-center">Đang tải...</p>;
  if (error) return <p className="p-8 text-center text-red-600">{error}</p>;

  return (
    <div className="p-8 bg-[#f9f9f9] min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-black border-b-4 border-red-600 inline-block">Sửa Banner</h1>

      {error && <p className="text-red-600 mb-4">{error}</p>}

      <div className="bg-white shadow-lg rounded-lg p-6 max-w-md mx-auto">
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-black">Tiêu đề</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full p-2 border rounded mt-1"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-black">Ảnh</label>
            <input type="file" onChange={handleImageChange} className="w-full p-2 border rounded mt-1" accept="image/*" />
            {previewImage && <img src={previewImage} alt="Preview" className="w-32 h-32 object-cover rounded shadow-md mt-2" />}
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-black">Link (nếu có)</label>
            <input
              type="text"
              value={formData.link}
              onChange={(e) => setFormData({ ...formData, link: e.target.value })}
              className="w-full p-2 border rounded mt-1"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-black">Trạng thái</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: parseInt(e.target.value) })}
              className="w-full p-2 border rounded mt-1"
            >
              <option value={1}>Hiển thị</option>
              <option value={0}>Ẩn</option>
            </select>
          </div>
          <div className="flex justify-end space-x-4">
            <button type="button" onClick={() => router.push('/admin/banners')} className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600">
              Hủy
            </button>
            <button type="submit" className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700">
              Lưu
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
