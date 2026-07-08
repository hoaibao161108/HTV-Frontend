import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar'; 
import { KeyRound, LogOut,LayoutDashboard } from 'lucide-react';

// 1. IMPORT FILE ĐỔI MẬT KHẨU CỦA EM VÀO ĐÂY
import ChangePasswordModal from '../pages/ChangePasswordModal'; 

const AdminLayout = () => {
    const navigate = useNavigate();
    
    // 2. TẠO STATE QUẢN LÝ ĐÓNG/MỞ MODAL
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

    const handleLogout = () => {
        if (window.confirm("Bạn có chắc chắn muốn đăng xuất khỏi hệ thống?")) {
            navigate('/login');
        }
    };

    // 3. SỬA HÀM NÀY ĐỂ BẬT MODAL THAY VÌ HIỆN ALERT
    const openChangePasswordModal = () => {
        setIsPasswordModalOpen(true); 
    };

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden pl-[260px]">
            
            <Sidebar />

            <div className="flex-1 flex flex-col overflow-hidden w-full">
                
                {/* === HEADER === */}
                <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-30 shrink-0">
                    <div className="flex justify-between items-center px-6 h-16">
                        
                     <div className="flex items-center gap-3">
    <div className="bg-slate-100 p-2 rounded-lg text-slate-500 border border-slate-200 shadow-sm hidden sm:block">
        <LayoutDashboard size={18} strokeWidth={2.5} />
    </div>
    <div className="flex flex-col">
        <h1 className="text-lg font-extrabold text-slate-900 leading-tight tracking-tight">Hệ thống Quản lý AMS</h1>
        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Đài truyền hình HTV</p>
    </div>
</div>
                        <div className="flex items-center gap-3">
                            <button 
                                onClick={openChangePasswordModal}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100 hover:text-blue-600 hover:border-blue-300 font-semibold text-sm transition-all"
                            >
                                <KeyRound size={16} />
                                <span>Đổi mật khẩu</span>
                            </button>
                            
                            <div className="h-6 w-px bg-slate-200"></div>

                            <button 
                                onClick={handleLogout}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg text-rose-600 hover:bg-rose-50 font-semibold text-sm transition-all"
                            >
                                <LogOut size={16} />
                                <span>Đăng xuất</span>
                            </button>
                        </div>
                    </div>
                </header>

                {/* === MAIN CONTENT === */}
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-50">
                    <Outlet />
                </main>
                
            </div>

            {/* 4. NHÚNG COMPONENT MODAL VÀO ĐÂY */}
            {/* Truyền hàm onClose để modal có thể tự đóng khi bấm Hủy hoặc X */}
            {isPasswordModalOpen && (
                <ChangePasswordModal onClose={() => setIsPasswordModalOpen(false)} />
            )}
            
        </div>
    );
};

export default AdminLayout;