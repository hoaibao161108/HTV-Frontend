import { useState, useEffect } from "react";
import { AuthContext } from "./AuthContext";
import axios from "../services/axiosInstance";
import toast from "react-hot-toast";

const AuthProvider = ({ children }) => {

  // 1. GẮN KHIÊN BẢO VỆ CHỐNG SẬP JSON
  const [user, setUser] = useState(() => {
    try {
      const data = localStorage.getItem("userInfo");
      // Chỉ parse khi data có thật và không phải là chữ "undefined"
      return data && data !== "undefined" ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !!localStorage.getItem("userToken");
  });

  useEffect(() => {
    // Tạm thời ẩn hàm lấy Profile vì Backend mình chưa làm API này
    // Sau này em viết API /profile thì mở ra lại
  }, []);

  const [loading, _setLoading] = useState(false);

  // ================= LOGIN (ĐÃ SỬA CHUẨN BACKEND SPRING BOOT) =================
  const login = async (username, password) => {
    try {
      // 2. GỌI THẲNG API 8080 VÀ SỬA BIẾN identifier THÀNH username
      const response = await axios.post("http://localhost:8080/api/users/login", { 
        username: username, 
        password: password 
      });

      // 3. HỨNG DỮ LIỆU TỪ SPRING BOOT TRẢ VỀ (Map<String, Object>)
      const { success, message, user } = response.data;

      if (success === true) {
        // Backend hiện tại chưa làm Token, nên thầy cấp 1 token giả để React cho qua cửa
        const fakeToken = "token-tam-thoi-cho-htv";

        localStorage.setItem("userToken", fakeToken);
        // Lưu thông tin user chuẩn JSON
        localStorage.setItem("userInfo", JSON.stringify(user));
        
        setUser(user);
        setIsAuthenticated(true);

        window.dispatchEvent(new Event("userAuthChanged"));

        toast.success(message); // Hiện popup "Đăng nhập thành công!"
        return { success: true };
      } else {
        toast.error(message); // Hiện popup "Sai mật khẩu!"
        return { success: false, message };
      }

    } catch (error) {
      const message = error.response?.data?.message || "Lỗi kết nối Backend!";
      toast.error(message);
      return { success: false, message };
    }
  };

  // ================= REGISTER =================
  const register = async (userData) => {
     // ... (Giữ nguyên đoạn code register cũ của em)
  };

  // ================= LOGOUT =================
  const logout = () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("userInfo");
    setUser(null);
    setIsAuthenticated(false);

    window.dispatchEvent(new Event("userAuthChanged"));
    toast.success("Đăng xuất thành công");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        loading,
        login,
        register,
        logout,
        setUser, 
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;