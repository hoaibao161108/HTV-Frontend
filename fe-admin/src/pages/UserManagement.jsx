import React, { useState, useEffect } from 'react';
import { UserService } from '../services/userService';
import { Users, Search, Edit, Trash2, X, Plus, ShieldCheck, UserCircle } from 'lucide-react';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    const [formData, setFormData] = useState({
        userId: null,
        name: '',
        code: '',
        pass: '',
        departmentId: 1,
        phoneNumber: '',
        status: 1 
    });

    const departments = [
        { id: 1, name: 'Quảng cáo' },
        { id: 2, name: 'Kế toán' },
        { id: 3, name: 'KT-SXCT' },
        { id: 4, name: 'Phát hành' },
        { id: 5, name: 'Ban giám đốc' }
    ];

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await UserService.getActiveUsers();
            setUsers(response.data);
        } catch (error) {
            console.error("Lỗi khi tải danh sách người dùng:", error);
        }
    };

    const handleAdd = () => {
        setCurrentUser(null); 
        setFormData({ userId: null, name: '', code: '', pass: '', departmentId: 1, phoneNumber: '', status: 1 });
        setIsModalOpen(true);
    };

    const handleEdit = (user) => {
        setCurrentUser(user);
        setFormData({
            ...user,
            pass: user.pass || '',
            departmentId: user.departmentId || 1,
            phoneNumber: user.phoneNumber || ''
        });
        setIsModalOpen(true);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSave = async () => {
        if (!formData.code || !formData.name) {
            alert("Vui lòng nhập đủ Tên đăng nhập và Tên người dùng!");
            return;
        }

        try {
            const payload = { ...formData, departmentId: parseInt(formData.departmentId) };
            const res = await UserService.saveUser(payload);
            if(res.data.success) {
                alert("Đã lưu thành công!");
                setIsModalOpen(false);
                fetchUsers();
            } else {
                alert(res.data.message);
            }
        } catch (error) {
            alert("Lỗi kết nối khi lưu người dùng!");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa người dùng này không?")) {
            try {
                const res = await UserService.deleteUser(id);
                if(res.data.success) {
                    alert("Đã xóa thành công!");
                    fetchUsers();
                }
            } catch (error) {
                alert("Lỗi khi xóa người dùng!");
            }
        }
    };

    const filteredUsers = users.filter(u => 
        (u.code && u.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (u.name && u.name.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="p-6 bg-slate-50 min-h-screen font-sans">
            {/* --- HEADER KHU VỰC --- */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-md">
                        <Users size={24} strokeWidth={2} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Quản lý Nhân sự</h2>
                        <p className="text-sm text-slate-600 font-medium mt-0.5">Quản lý tài khoản và phân quyền truy cập hệ thống</p>
                    </div>
                </div>
                <button 
                    onClick={handleAdd} 
                    className="bg-indigo-600 hover:bg-indigo-700 transition-all duration-200 text-white px-5 py-2.5 rounded-xl shadow-md font-bold flex items-center gap-2 max-w-max"
                >
                    <Plus size={20} strokeWidth={2.5} /> Thêm tài khoản
                </button>
            </div>

            {/* --- THANH CÔNG CỤ (TÌM KIẾM) --- */}
            <div className="bg-white p-4 rounded-t-xl border-x border-t border-slate-300 flex items-center gap-3 shadow-sm">
                <div className="relative w-full md:w-96">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="text-slate-500" size={18} />
                    </div>
                    <input 
                        type="text" 
                        placeholder="Tìm kiếm theo mã đăng nhập, tên..." 
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-medium text-sm shadow-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* --- BẢNG DỮ LIỆU --- */}
            <div className="bg-white rounded-b-xl shadow-md border border-slate-300 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap">
                        <thead className="bg-slate-100 border-b border-slate-300 text-slate-800 text-xs uppercase tracking-wider font-extrabold">
                            <tr>
                                <th className="px-6 py-4 text-center w-16">STT</th>
                                <th className="px-6 py-4">Đăng nhập (Code)</th>
                                <th className="px-6 py-4">Tên nhân sự</th>
                                <th className="px-6 py-4">Trực thuộc (Phòng ban)</th>
                                <th className="px-6 py-4 text-center w-32">Hành động</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-sm">
                            {filteredUsers.map((user, index) => {
                                const deptName = departments.find(d => d.id === user.departmentId)?.name || 'Chưa xếp phòng';
                                return (
                                    <tr key={user.userId} className="hover:bg-indigo-50/60 transition-colors group">
                                        <td className="px-6 py-4 text-center font-bold text-slate-500">{index + 1}</td>
                                        <td className="px-6 py-4">
                                            <span className="font-bold text-slate-900 bg-slate-100 px-3 py-1.5 rounded-md border border-slate-300">{user.code}</span>
                                        </td>
                                        <td className="px-6 py-4 font-bold text-slate-900 flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-indigo-200 text-indigo-800 font-extrabold flex items-center justify-center shrink-0 border border-indigo-300">
                                                {user.name.charAt(0).toUpperCase()}
                                            </div>
                                            {user.name}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="flex items-center gap-2 text-slate-700 font-semibold">
                                                <ShieldCheck size={18} className={user.departmentId === 5 ? "text-amber-500" : "text-indigo-600"} />
                                                {deptName}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="flex items-center justify-center gap-2 opacity-90 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => handleEdit(user)} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors border border-transparent hover:border-blue-200" title="Cập nhật">
                                                    <Edit size={18} strokeWidth={2.5}/>
                                                </button>
                                                <button onClick={() => handleDelete(user.userId)} className="p-2 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors border border-transparent hover:border-rose-200" title="Xóa">
                                                    <Trash2 size={18} strokeWidth={2.5}/>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {filteredUsers.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                                        <UserCircle size={48} className="mx-auto mb-3 opacity-30" />
                                        <p className="font-semibold text-base">Không tìm thấy dữ liệu nhân sự nào.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* --- MODAL FORM --- */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200">
                        
                        {/* Modal Header */}
                        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
                                <div className="bg-indigo-600 text-white p-1.5 rounded-lg shadow-sm">
                                    {currentUser ? <Edit size={18}/> : <Plus size={18}/>} 
                                </div>
                                {currentUser ? 'Cập nhật tài khoản' : 'Thêm mới tài khoản'}
                            </h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg transition-colors">
                                <X size={24} strokeWidth={2.5}/>
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 space-y-5 bg-white">
                            <div>
                                <label className="block text-xs font-extrabold text-slate-600 mb-1.5 uppercase tracking-wider">ID Hệ thống</label>
                                <input type="text" value={formData.userId || ''} readOnly placeholder="Tự động tạo sau khi lưu" className="w-full px-4 py-2.5 rounded-lg bg-slate-100 border border-slate-300 text-slate-500 cursor-not-allowed outline-none font-bold text-sm shadow-inner" />
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Tên đăng nhập <span className="text-rose-600">*</span></label>
                                    <input type="text" name="code" value={formData.code} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-bold text-slate-900 text-sm shadow-sm" placeholder="VD: admin..." />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Mật khẩu</label>
                                    <input type="password" name="pass" value={formData.pass} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-medium text-slate-900 text-sm shadow-sm" placeholder="••••••••" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-800 mb-1.5">Họ và tên (Hiển thị) <span className="text-rose-600">*</span></label>
                                <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-bold text-slate-900 text-sm shadow-sm" placeholder="Nhập họ tên đầy đủ..." />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Trực thuộc Phòng ban</label>
                                    <select name="departmentId" value={formData.departmentId} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none text-slate-900 font-bold text-sm shadow-sm">
                                        {departments.map(d => (
                                            <option key={d.id} value={d.id}>{d.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Số điện thoại liên hệ</label>
                                    <input type="text" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-bold text-slate-900 text-sm shadow-sm" placeholder="09xx..." />
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3 rounded-b-2xl">
                            <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-sm bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold rounded-lg shadow-sm transition-colors">
                                Hủy bỏ
                            </button>
                            <button onClick={handleSave} className="px-6 py-2.5 text-sm bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md transition-colors">
                                {currentUser ? 'Cập nhật tài khoản' : 'Tạo tài khoản'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserManagement;