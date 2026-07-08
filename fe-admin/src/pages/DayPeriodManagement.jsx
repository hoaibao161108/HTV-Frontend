import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { SunMedium, Plus, Search, Edit, Trash2, X, CheckCircle2, XCircle, Clock } from 'lucide-react';

const BASE_URL = 'http://localhost:8080/api/day-periods';

const DayPeriodManagement = () => {
    // === LOGIC GIỮ NGUYÊN 100% ===
    const [dayPeriods, setDayPeriods] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // State tìm kiếm mới thêm vào
    const [searchTerm, setSearchTerm] = useState('');

    const [formData, setFormData] = useState({
        periodId: null,
        code: '',
        name: '',
        startTime: '',
        endTime: '',
        isPrintFilter: 0,
        description: '',
        status: 1
    });

    useEffect(() => {
        fetchDayPeriods();
    }, []);

    const fetchDayPeriods = async () => {
        try {
            const res = await axios.get(BASE_URL);
            setDayPeriods(res.data);
        } catch (error) {
            console.error("Lỗi tải danh sách buổi phát sóng:", error);
        }
    };

    const formatTime = (timeStr) => {
        if (!timeStr) return '';
        let timePart = timeStr.includes(' ') ? timeStr.split(' ')[1] : timeStr;
        if (timePart.includes('T')) timePart = timePart.split('T')[1];
        return timePart.substring(0, 5);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleCheckboxChange = (e) => {
        const { name, checked } = e.target;
        setFormData({ ...formData, [name]: checked ? 1 : 0 });
    };

    const handleAdd = () => {
        setFormData({
            periodId: null,
            code: '',
            name: '',
            startTime: '',
            endTime: '',
            isPrintFilter: 0,
            description: '',
            status: 1
        });
        setIsModalOpen(true);
    };

    const handleEdit = (item) => {
        setFormData({
            ...item,
            startTime: formatTime(item.startTime),
            endTime: formatTime(item.endTime),
            description: item.description || ''
        });
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        if (!formData.code || !formData.name || !formData.startTime || !formData.endTime) {
            alert("Vui lòng nhập đầy đủ thông tin: Mã, Tên và Giờ phát sóng!");
            return;
        }
        try {
            await axios.post(`${BASE_URL}/save`, formData);
            alert("Lưu dữ liệu thành công!");
            setIsModalOpen(false);
            fetchDayPeriods();
        } catch (error) {
            console.error("Lỗi khi lưu:", error);
            alert("Không thể lưu, vui lòng kiểm tra trùng Mã buổi phát sóng!");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa buổi phát sóng này không?")) {
            try {
                await axios.delete(`${BASE_URL}/${id}`);
                alert("Xóa thành công!");
                fetchDayPeriods();
            } catch (error) {
                console.error("Lỗi khi xóa:", error);
                alert("Có lỗi xảy ra khi xóa dữ liệu!");
            }
        }
    };

    // Thuật toán lọc tìm kiếm
    const filteredPeriods = dayPeriods.filter(p => 
        (p.code && p.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (p.name && p.name.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // === GIAO DIỆN CHUẨN PREMIUM ===
    return (
        <div className="p-6 bg-slate-50 min-h-screen font-sans">
            {/* --- HEADER KHU VỰC --- */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-md">
                        <SunMedium size={24} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Danh mục Buổi Phát Sóng</h2>
                        <p className="text-sm text-slate-600 font-medium mt-0.5">Quản lý các khung thời gian Sáng, Trưa, Chiều, Tối</p>
                    </div>
                </div>
                <button 
                    onClick={handleAdd}
                    className="bg-indigo-600 hover:bg-indigo-700 transition-all duration-200 text-white px-5 py-2.5 rounded-xl shadow-md font-bold flex items-center gap-2 max-w-max"
                >
                    <Plus size={20} strokeWidth={2.5} /> Thêm mới Buổi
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
                        placeholder="Tìm kiếm theo mã, tên buổi..." 
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-medium text-sm shadow-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* --- BẢNG HIỂN THỊ DANH SÁCH --- */}
            <div className="bg-white rounded-b-xl shadow-md border border-slate-300 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap">
                        <thead className="bg-slate-100 border-b border-slate-300 text-slate-800 text-xs uppercase tracking-wider font-extrabold">
                            <tr>
                                <th className="px-6 py-4">Mã buổi</th>
                                <th className="px-6 py-4">Tên buổi</th>
                                <th className="px-6 py-4 text-center">Khung giờ</th>
                                <th className="px-6 py-4">Mô tả</th>
                                <th className="px-6 py-4 text-center">Trạng thái</th>
                                <th className="px-6 py-4 text-center w-32">Hành động</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-sm">
                            {filteredPeriods.map((item) => (
                                <tr key={item.periodId} className="hover:bg-indigo-50/60 transition-colors group">
                                    <td className="px-6 py-4">
                                        <span className="font-bold text-slate-900 bg-slate-100 px-3 py-1.5 rounded-md border border-slate-300">
                                            {item.code}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-bold text-slate-900">{item.name}</td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
                                            <span className="text-emerald-600 font-bold">{formatTime(item.startTime)}</span>
                                            <span className="text-slate-400 font-medium">-</span>
                                            <span className="text-amber-600 font-bold">{formatTime(item.endTime)}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 max-w-[200px] truncate" title={item.description}>
                                        {item.description || <span className="text-slate-400 italic">Không có mô tả</span>}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex justify-center">
                                            {item.status === 1 ? (
                                                <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold border border-emerald-200">
                                                    <CheckCircle2 size={14} /> Đang dùng
                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-1.5 px-3 py-1 bg-rose-100 text-rose-700 rounded-full text-xs font-bold border border-rose-200">
                                                    <XCircle size={14} /> Ngừng dùng
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex items-center justify-center gap-2 opacity-90 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => handleEdit(item)} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors border border-transparent hover:border-blue-200" title="Cập nhật">
                                                <Edit size={18} strokeWidth={2.5}/>
                                            </button>
                                            <button onClick={() => handleDelete(item.periodId)} className="p-2 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors border border-transparent hover:border-rose-200" title="Xóa">
                                                <Trash2 size={18} strokeWidth={2.5}/>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredPeriods.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                                        <Clock size={48} className="mx-auto mb-3 opacity-30" />
                                        <p className="font-semibold text-base">Không tìm thấy Buổi phát sóng nào.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* --- MODAL POPUP THÊM/SỬA --- */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200">
                        
                        {/* Modal Header */}
                        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
                                <div className="bg-indigo-600 text-white p-1.5 rounded-lg shadow-sm">
                                    {formData.periodId ? <Edit size={18}/> : <Plus size={18}/>} 
                                </div>
                                {formData.periodId ? 'Cập nhật Buổi phát sóng' : 'Thêm mới Buổi phát sóng'}
                            </h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg transition-colors">
                                <X size={24} strokeWidth={2.5}/>
                            </button>
                        </div>
                        
                        {/* Modal Body */}
                        <div className="p-6 space-y-5 bg-white">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Mã buổi <span className="text-rose-600">*</span></label>
                                    <input type="text" name="code" value={formData.code} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-bold text-slate-900 text-sm shadow-sm uppercase" placeholder="VD: 1-SA" />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Trạng thái hoạt động</label>
                                    <select name="status" value={formData.status} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-bold text-slate-900 text-sm shadow-sm">
                                        <option value={1}>1 - Đang sử dụng</option>
                                        <option value={0}>0 - Ngừng sử dụng</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-800 mb-1.5">Tên buổi phát sóng <span className="text-rose-600">*</span></label>
                                <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-bold text-slate-900 text-sm shadow-sm" placeholder="VD: 1-Sáng" />
                            </div>

                            <div className="grid grid-cols-2 gap-5 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                                <div>
                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Giờ bắt đầu <span className="text-rose-600">*</span></label>
                                    <input type="time" name="startTime" value={formData.startTime} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all outline-none font-bold text-emerald-700 text-sm shadow-sm" />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Giờ kết thúc <span className="text-rose-600">*</span></label>
                                    <input type="time" name="endTime" value={formData.endTime} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all outline-none font-bold text-amber-700 text-sm shadow-sm" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-800 mb-1.5">Mô tả thêm / Ghi chú</label>
                                <textarea name="description" value={formData.description} onChange={handleChange} rows="2" className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-medium text-slate-700 text-sm shadow-sm resize-none" placeholder="Nhập ghi chú chi tiết..."></textarea>
                            </div>

                            <div className="flex items-center gap-2 pt-2">
                                <div className="relative flex items-center justify-center">
                                    <input 
                                        type="checkbox" 
                                        name="isPrintFilter" 
                                        id="isPrintFilter" 
                                        checked={formData.isPrintFilter === 1} 
                                        onChange={handleCheckboxChange} 
                                        className="peer appearance-none w-5 h-5 border-2 border-slate-300 rounded hover:border-indigo-500 checked:bg-indigo-600 checked:border-indigo-600 transition-all cursor-pointer" 
                                    />
                                    <CheckCircle2 size={14} strokeWidth={3} className="absolute text-white pointer-events-none opacity-0 peer-checked:opacity-100" />
                                </div>
                                <label htmlFor="isPrintFilter" className="text-sm text-slate-700 font-bold cursor-pointer select-none">
                                    Áp dụng in bộ lọc báo cáo
                                </label>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3 rounded-b-2xl">
                            <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-sm bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold rounded-lg shadow-sm transition-colors">
                                Hủy bỏ
                            </button>
                            <button onClick={handleSave} className="px-6 py-2.5 text-sm bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md transition-colors">
                                {formData.periodId ? 'Lưu thay đổi' : 'Tạo Buổi phát sóng'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DayPeriodManagement;