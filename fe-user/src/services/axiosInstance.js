import axios from "axios";

const response = await axios.post("http://localhost:8080/api/users/login", {
    username: username, // Đổi thành username cho khớp với file LoginRequest.java
    password: password
});

// Request interceptor - Thêm token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("userToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor - Xử lý lỗi
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      !error.config.url.includes("/auth/login")
    ) {
      // Xóa hết thông tin đăng nhập
      localStorage.removeItem("userToken");
      localStorage.removeItem("userInfo");

      // Chỉ redirect nếu chưa ở trang login
      if (!window.location.pathname.includes("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
