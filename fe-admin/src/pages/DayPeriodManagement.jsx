import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api/day-periods';

const DayPeriodManagement = () => {
    const [dayPeriods, setDayPeriods] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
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

    // --- HÀM CẮT TỈA THỜI GIAN: Chỉ hiển thị Giờ + Phút (HH:mm) ---
    const formatTime = (timeStr) => {
        if (!timeStr) return '';
        // Tách lấy phần giờ phía sau nếu chuỗi chứa ngày tháng (VD: "2007-01-01 05:00:00")
        let timePart = timeStr.includes(' ') ? timeStr.split(' ')[1] : timeStr;
        if (timePart.includes('T')) timePart = timePart.split('T')[1];
        
        // Cắt lấy đúng 5 ký tự đầu (HH:mm)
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

    // Bấm nút Thêm mới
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

    // Bấm nút Sửa (Đã bọc formatTime để điền đúng vào ô input time)
    const handleEdit = (item) => {
        setFormData({
            ...item,
            startTime: formatTime(item.startTime),
            endTime: formatTime(item.endTime),
            description: item.description || ''
        });
        setIsModalOpen(true);
    };

    // Gọi API lưu dữ liệu (Thêm / Sửa)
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

    // Gọi API xóa buổi phát sóng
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

    return (
        <div className="p-6 bg-slate-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-800">Danh mục Buổi Phát Sóng</h2>
                <button 
                    onClick={handleAdd}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-4 rounded shadow transition-colors text-sm"
                >
                    + Thêm mới Buổi
                </button>
            </div>

            {/* BẢNG HIỂN THỊ DANH SÁCH */}
            <div className="bg-white rounded-lg shadow overflow-hidden border border-slate-200">
                <table className="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                            <th className="p-3.5">Mã buổi</th>
                            <th className="p-3.5">Tên buổi</th>
                            <th className="p-3.5">Bắt đầu</th>
                            <th className="p-3.5">Kết thúc</th>
                            <th className="p-3.5">Mô tả</th>
                            <th className="p-3.5">Trạng thái</th>
                            <th className="p-3.5 text-center">Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-slate-600">
                        {dayPeriods.map((item) => (
                            <tr key={item.periodId} className="hover:bg-slate-50/80 transition-colors">
                                <td className="p-3.5 font-semibold text-slate-900">{item.code}</td>
                                <td className="p-3.5">{item.name}</td>
                                <td className="p-3.5 text-emerald-600 font-medium">{formatTime(item.startTime)}</td>
                                <td className="p-3.5 text-amber-600 font-medium">{formatTime(item.endTime)}</td>
                                <td className="p-3.5 max-w-xs truncate">{item.description || '...'}</td>
                                <td className="p-3.5">
                                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${item.status === 1 ? 'bg-green-100 text-green-700' : 'bg-rose-100 text-rose-700'}`}>
                                        {item.status === 1 ? 'Đang dùng' : 'Ngừng dùng'}
                                    </span>
                                </td>
                                <td className="p-3.5 text-center whitespace-nowrap">
                                    <button 
                                        onClick={() => handleEdit(item)}
                                        className="bg-blue-500 hover:bg-blue-600 text-white text-xs px-3 py-1.5 rounded font-medium mr-2 transition-colors"
                                    >
                                        Sửa
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(item.periodId)}
                                        className="bg-rose-500 hover:bg-rose-600 text-white text-xs px-3 py-1.5 rounded font-medium transition-colors"
                                    >
                                        Xóa
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {dayPeriods.length === 0 && (
                            <tr>
                                <td colSpan="7" className="p-8 text-center text-slate-400 italic">Không có dữ liệu hiển thị</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* MODAL POPUP NHẬP LIỆU */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-[450px] border border-slate-200 overflow-hidden">
                        <div className="bg-slate-800 text-white p-4">
                            <h3 className="font-bold text-base">Chi tiết Buổi phát sóng</h3>
                        </div>
                        
                        <div className="p-5 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Mã buổi phát sóng:</label>
                                <input type="text" name="code" value={formData.code} onChange={handleChange} className="w-full border border-slate-300 rounded p-2 text-sm focus:outline-none focus:border-blue-500" placeholder="VD: 1-SA" />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Tên buổi phát sóng:</label>
                                <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full border border-slate-300 rounded p-2 text-sm focus:outline-none focus:border-blue-500" placeholder="VD: 1-Sáng" />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">Bắt đầu (Giờ):</label>
                                    <input type="time" name="startTime" value={formData.startTime} onChange={handleChange} className="w-full border border-slate-300 rounded p-2 text-sm focus:outline-none focus:border-blue-500" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">Kết thúc (Giờ):</label>
                                    <input type="time" name="endTime" value={formData.endTime} onChange={handleChange} className="w-full border border-slate-300 rounded p-2 text-sm focus:outline-none focus:border-blue-500" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Mô tả thêm:</label>
                                <textarea name="description" value={formData.description} onChange={handleChange} rows="2" className="w-full border border-slate-300 rounded p-2 text-sm focus:outline-none focus:border-blue-500" placeholder="Nhập ghi chú..."></textarea>
                            </div>

                            <div className="flex items-center gap-4 pt-1">
                                <div className="flex items-center gap-1.5">
                                    <input type="checkbox" name="isPrintFilter" id="isPrintFilter" checked={formData.isPrintFilter === 1} onChange={handleCheckboxChange} className="rounded text-blue-500 focus:ring-0" />
                                    <label htmlFor="isPrintFilter" className="text-xs text-slate-700 font-medium cursor-pointer">In bộ lọc</label>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <label className="text-xs text-slate-600 font-semibold">Trạng thái:</label>
                                    <select name="status" value={formData.status} onChange={handleChange} className="border border-slate-300 rounded p-1 text-xs focus:outline-none">
                                        <option value={1}>Đang dùng</option>
                                        <option value={0}>Ngừng dùng</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-50 px-5 py-3.5 flex justify-end gap-2.5 border-t border-slate-100">
                            <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-slate-300 text-slate-700 text-xs font-semibold rounded hover:bg-slate-100 transition-colors">
                                Hủy bỏ
                            </button>
                            <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded hover:bg-blue-700 shadow-sm transition-colors">
                                Lưu thay đổi
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DayPeriodManagement;