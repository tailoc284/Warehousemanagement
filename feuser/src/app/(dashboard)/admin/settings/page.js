export default function SettingsPage() {
  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Cài đặt hệ thống</h1>

      <form className="grid grid-cols-2 gap-6 bg-white p-6 rounded-lg shadow-md">
        {/* Cài đặt Website */}
        <div>
          <h2 className="text-lg font-semibold mb-4 text-gray-700">Cài đặt Website</h2>

          <div className="mb-4">
            <label className="block mb-1 font-medium text-gray-800">Tên website</label>
            <input
              type="text"
              defaultValue="Shop Vòng Tay Lộc"
              className="w-full border border-gray-300 rounded-md p-2 text-black bg-white"
            />
          </div>

          <div className="mb-4">
            <label className="block mb-1 font-medium text-gray-800">Logo URL</label>
            <input
              type="text"
              defaultValue="/logo.png"
              className="w-full border border-gray-300 rounded-md p-2 text-black bg-white"
            />
          </div>

          <div className="mb-4">
            <label className="block mb-1 font-medium text-gray-800">Email liên hệ</label>
            <input
              type="email"
              defaultValue="support@shop.com"
              className="w-full border border-gray-300 rounded-md p-2 text-black bg-white"
            />
          </div>
        </div>

        {/* Cài đặt Chung */}
        <div>
          <h2 className="text-lg font-semibold mb-4 text-gray-700">Cài đặt Chung</h2>

          <div className="mb-4">
            <label className="block mb-1 font-medium text-gray-800">Ngôn ngữ</label>
            <select className="w-full border border-gray-300 rounded-md p-2 text-black bg-white">
              <option>Tiếng Việt</option>
              <option>English</option>
            </select>
          </div>

          <div className="mb-4">
            <label className="block mb-1 font-medium text-gray-800">Múi giờ</label>
            <select className="w-full border border-gray-300 rounded-md p-2 text-black bg-white">
              <option>Asia/Ho_Chi_Minh (GMT+7)</option>
              <option>UTC+0</option>
            </select>
          </div>

          <div className="mb-4">
            <label className="block mb-1 font-medium text-gray-800">Chế độ</label>
            <select className="w-full border border-gray-300 rounded-md p-2 text-black bg-white">
              <option>Sáng</option>
              <option>Tối</option>
            </select>
          </div>
        </div>
      </form>

      <div className="mt-6">
        <button
          type="submit"
          className="px-6 py-2 bg-red-600 text-white font-semibold rounded-md hover:bg-red-700"
        >
          Lưu thay đổi
        </button>
      </div>
    </div>
  )
}
