import axios from "axios";
import config from "./config";

// Tạo axios instance dùng chung
const axiosInstance = axios.create({
  baseURL: config.API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

// 🧠 Thêm token nếu có
axiosInstance.interceptors.request.use(
  (req) => {
    const token = localStorage.getItem("token");
    if (token) req.headers.Authorization = `Bearer ${token}`;
    return req;
  },
  (err) => Promise.reject(err)
);

// 🛠️ Xử lý lỗi chung
axiosInstance.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response) {
      console.error("API Error:", err.response.status, err.response.data);
    } else if (err.request) {
      console.error("No response from server:", err.request);
    } else {
      console.error("Request setup error:", err.message);
    }
    return Promise.reject(err);
  }
);

export default axiosInstance;
