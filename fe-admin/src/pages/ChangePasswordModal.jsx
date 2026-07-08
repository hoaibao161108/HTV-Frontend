import React, { useState } from 'react';
import { X, Save } from 'lucide-react';

const ChangePasswordModal = ({ onClose }) => {
    // State quản lý dữ liệu nhập vào form
    const [passwords, setPasswords] = useState({
        oldPass: '',
        newPass: '',
        confirmPass: ''
    });

    const handleChange = (e) => {
        setPasswords({ ...passwords, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault(); // Ngăn chặn reload trang khi submit form
        
        // Kiểm tra cơ bản
        if (!passwords.oldPass || !passwords.newPass || !passwords.confirmPass) {
            alert("Vui lòng điền đầy đủ thông tin!");
            return;
        }
        if (passwords.newPass !== passwords.confirmPass) {
            alert("Mật khẩu xác nhận không khớp!");
            return;
        }
        
        // TODO: Sau này em gọi API Update Password ở đây nhé
        // await axios.post('/api/users/change-password', passwords);
        
        alert("Tính năng đang hoàn thiện. Dữ liệu hợp lệ!");
        onClose(); // Đóng popup sau khi lưu thành công
    };

    return (
        // LỚP PHỦ NỀN MỜ (OVERLAY) - fixed inset-0 giúp nó nổi lên trên tất cả
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
            
            {/* HỘP THOẠI MODAL */}
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                
                {/* Header Modal */}
                <div className="bg-blue-600 p-4 flex justify-between items-center text-white">
                    <h3 className="font-bold text-lg">Đổi Mật Khẩu</h3>
                    <button onClick={onClose} className="hover:bg-blue-500 p-1 rounded transition-colors">
                        <X size={20}/>
                    </button>
                </div>

                {/* Body Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4 bg-slate-50">
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700">Mật khẩu hiện tại</label>
                        <input 
                            type="password" 
                            name="oldPass"
                            value={passwords.oldPass}
                            onChange={handleChange}
                            className="w-full border-2 p-2.5 rounded-lg focus:border-blue-500 outline-none transition-colors" 
                            placeholder="Nhập mật khẩu cũ..." 
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700">Mật khẩu mới</label>
                        <input 
                            type="password" 
                            name="newPass"
                            value={passwords.newPass}
                            onChange={handleChange}
                            className="w-full border-2 p-2.5 rounded-lg focus:border-blue-500 outline-none transition-colors" 
                            placeholder="Nhập mật khẩu mới..." 
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold mb-1 text-slate-700">Xác nhận mật khẩu mới</label>
                        <input 
                            type="password" 
                            name="confirmPass"
                            value={passwords.confirmPass}
                            onChange={handleChange}
                            className="w-full border-2 p-2.5 rounded-lg focus:border-blue-500 outline-none transition-colors" 
                            placeholder="Nhập lại mật khẩu mới..." 
                        />
                    </div>

                    {/* Footer Modal */}
                    <div className="pt-4 mt-2 border-t flex justify-end gap-3">
                        <button 
                            type="button" 
                            onClick={onClose} 
                            className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-lg transition-colors"
                        >
                            Hủy
                        </button>
                        <button 
                            type="submit" 
                            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-md flex items-center gap-2 transition-colors"
                        >
                            <Save size={18} /> Lưu Thay Đổi
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ChangePasswordModal;