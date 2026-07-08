import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShieldCheck, Users, Tv, Save, MousePointerClick, CheckCircle2 } from 'lucide-react';

const BASE_URL = 'http://localhost:8080/api';

const PermissionManagement = () => {
    // === LOGIC GIỮ NGUYÊN 100% ===
    const [users, setUsers] = useState([]);
    const [channels, setChannels] = useState([]);
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [checkedChannels, setCheckedChannels] = useState([]);

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            const resUsers = await axios.get(`${BASE_URL}/users/active`);
            setUsers(resUsers.data);
            const resChannels = await axios.get(`${BASE_URL}/permissions/channels`);
            setChannels(resChannels.data);
        } catch (error) {
            console.error("Lỗi tải dữ liệu ban đầu:", error);
        }
    };

    const handleUserClick = async (userId) => {
        setSelectedUserId(userId); 
        try {
            const res = await axios.get(`${BASE_URL}/permissions/user/${userId}`);
            setCheckedChannels(res.data);
        } catch (error) {
            console.error("Lỗi lấy quyền user:", error);
            setCheckedChannels([]); 
        }
    };

    const handleCheckboxChange = (channelId) => {
        if (checkedChannels.includes(channelId)) {
            setCheckedChannels(checkedChannels.filter(id => id !== channelId));
        } else {
            setCheckedChannels([...checkedChannels, channelId]);
        }
    };

    const handleSave = async () => {
        if (!selectedUserId) {
            alert("Vui lòng chọn 1 nhân sự ở cột bên trái trước!");
            return;
        }
        try {
            await axios.post(`${BASE_URL}/permissions/save`, {
                userId: selectedUserId,
                channelIds: checkedChannels
            });
            alert("Đã lưu phân quyền thành công!");
        } catch (error) {
            console.error("Lỗi khi lưu phân quyền:", error);
            alert("Có lỗi xảy ra, không thể lưu!");
        }
    };

    // === GIAO DIỆN ĐÃ ĐƯỢC NÂNG CẤP ===
    return (
        <div className="p-6 bg-slate-50 min-h-screen font-sans">
            
            {/* HEADER KHU VỰC */}
            <div className="flex items-center gap-3 mb-6">
                <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-md">
                    <ShieldCheck size={24} strokeWidth={2} />
                </div>
                <div>
                    <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Phân quyền thao tác Kênh</h2>
                    <p className="text-sm text-slate-600 font-medium mt-0.5">Thiết lập quyền truy cập kênh phát sóng cho từng nhân sự</p>
                </div>
            </div>
            
            {/* GRID CHIA 2 CỘT */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)] min-h-[600px]">
                
                {/* --- CỘT TRÁI: DANH SÁCH USER --- */}
                <div className="lg:col-span-4 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
                    <div className="bg-slate-50 border-b border-slate-200 px-5 py-4">
                        <h3 className="font-bold text-slate-800 flex items-center gap-2">
                            <Users size={18} className="text-indigo-600"/> Danh sách nhân sự
                        </h3>
                    </div>
                    
                    <div className="overflow-y-auto flex-1 p-3 space-y-1">
                        {users.map(user => {
                            const isSelected = selectedUserId === user.userId;
                            return (
                                <div 
                                    key={user.userId} 
                                    onClick={() => handleUserClick(user.userId)}
                                    className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 border ${
                                        isSelected 
                                        ? 'bg-indigo-50 border-indigo-200 shadow-sm' 
                                        : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-200'
                                    }`}
                                >
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shrink-0 transition-colors ${
                                        isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                                    }`}>
                                        {user.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="flex-1 overflow-hidden">
                                        <div className={`font-bold truncate ${isSelected ? 'text-indigo-900' : 'text-slate-800'}`}>
                                            {user.name}
                                        </div>
                                        <div className="text-xs text-slate-500 font-medium truncate mt-0.5">
                                            Code: {user.code}
                                        </div>
                                    </div>
                                    {isSelected && (
                                        <CheckCircle2 size={20} className="text-indigo-600 shrink-0" />
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* --- CỘT PHẢI: DANH SÁCH KÊNH --- */}
                <div className="lg:col-span-8 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
                    
                    {/* Header Cột phải */}
                    <div className="bg-slate-50 border-b border-slate-200 px-6 py-3.5 flex justify-between items-center h-[68px]">
                        <h3 className="font-bold text-slate-800 flex items-center gap-2">
                            <Tv size={18} className="text-indigo-600"/> Kênh được phép thao tác
                        </h3>
                        {selectedUserId && (
                            <button 
                                onClick={handleSave}
                                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-sm flex items-center gap-2 transition-colors text-sm"
                            >
                                <Save size={16}/> Lưu Phân Quyền
                            </button>
                        )}
                    </div>
                    
                    <div className="overflow-y-auto flex-1">
                        {/* Nhắc nhở nếu chưa chọn User */}
                        {!selectedUserId ? (
                            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4 p-8">
                                <div className="bg-slate-50 p-4 rounded-full">
                                    <MousePointerClick size={48} className="text-slate-300" />
                                </div>
                                <p className="font-semibold text-lg text-slate-500">Chưa chọn nhân sự</p>
                                <p className="text-sm">Vui lòng nhấp chọn một nhân sự ở cột bên trái để bắt đầu thiết lập quyền.</p>
                            </div>
                        ) : (
                            /* Hiển thị Bảng Checkbox khi đã chọn User */
                            <table className="w-full text-left whitespace-nowrap text-sm">
                                <thead className="bg-white border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider font-extrabold sticky top-0 z-10">
                                    <tr>
                                        <th className="px-6 py-4 w-20 text-center">Cấp quyền</th>
                                        <th className="px-6 py-4">Mã kênh</th>
                                        <th className="px-6 py-4">Tên kênh phát sóng</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {channels.map(channel => {
                                        const isChecked = checkedChannels.includes(channel.channelId);
                                        return (
                                            <tr 
                                                key={channel.channelId} 
                                                className={`transition-colors hover:bg-slate-50 cursor-pointer ${isChecked ? 'bg-indigo-50/30' : ''}`}
                                                onClick={() => handleCheckboxChange(channel.channelId)} // Cho phép click vào cả dòng để check
                                            >
                                                <td className="px-6 py-4 text-center">
                                                    <input 
                                                        type="checkbox" 
                                                        className="w-5 h-5 rounded border-slate-300 text-indigo-600 accent-indigo-600 cursor-pointer"
                                                        checked={isChecked}
                                                        onChange={() => {}} // Đã xử lý ở tr onClick
                                                        onClick={(e) => e.stopPropagation()} // Ngăn chặn nổi bọt event khi click trực tiếp vào ô vuông
                                                    />
                                                </td>
                                                <td className="px-6 py-4 font-bold text-slate-700">{channel.code}</td>
                                                <td className="px-6 py-4 font-semibold text-slate-900">{channel.name}</td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default PermissionManagement;