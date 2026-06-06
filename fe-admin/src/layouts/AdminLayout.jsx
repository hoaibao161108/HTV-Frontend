import { useNavigate, Outlet } from "react-router-dom";
import React, { useState } from "react";
import Sidebar from "../components/Sidebar";
// 1. THÊM IMPORT POPUP VÀO ĐÂY (Kiểm tra lại đường dẫn xem có đúng thư mục components không nhé)
import ChangePasswordModal from "../pages/ChangePasswordModal";
const AdminLayout = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  // 2. THÊM STATE ĐỂ BẬT/TẮT POPUP ĐỔI MẬT KHẨU
  const [isChangePassOpen, setIsChangePassOpen] = useState(false);
  
  // Tạm thời gán ID = 1. Sau này làm tính năng đăng nhập xong, em sẽ lấy ID thực tế từ localStorage ra nhé.
  const currentUserId = 1; 

  const logout = () => {
    localStorage.removeItem("adminToken");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#FDEDED] flex">

      {/* SIDEBAR */}
      <Sidebar isOpen={isOpen} setIsOpen={setIsOpen} />

      {/* MAIN */}
      <div className="flex-1 flex flex-col md:ml-64 w-full">

        {/* HEADER */}
        <div className="p-4 bg-white shadow flex items-center justify-between sticky top-0 z-30">
          <button
            className="md:hidden text-xl"
            onClick={() => setIsOpen(true)}
          >
            ☰
          </button>

          <h1 className="font-semibold">Admin Panel</h1>

          {/* 3. KHU VỰC CHỨA NÚT BÊN PHẢI ĐÃ ĐƯỢC CẬP NHẬT */}
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsChangePassOpen(true)}
              className="px-3 py-1.5 bg-blue-500 text-white rounded font-semibold hover:bg-blue-600 transition-colors text-sm"
            >
              Đổi mật khẩu
            </button>
            <button onClick={logout} className="text-red-500 font-semibold hover:text-red-700">
              Logout
            </button>
          </div>
        </div>

        {/* CONTENT */}
        <div className="p-4 md:p-6 w-full max-w-full overflow-x-hidden">
          <Outlet />
        </div>
      </div>

      {/* 4. ĐẶT POPUP Ở ĐÂY ĐỂ NÓ CHỜ SẴN */}
      <ChangePasswordModal 
          isOpen={isChangePassOpen} 
          onClose={() => setIsChangePassOpen(false)} 
          userId={currentUserId} 
      />
    </div>
  );
};

export default AdminLayout;