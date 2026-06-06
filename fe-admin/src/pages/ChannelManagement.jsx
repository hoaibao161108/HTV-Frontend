import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api/channels';

const ChannelManagement = () => {
    const [channels, setChannels] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Form data ứng với các trường trong Database và Thiết kế của sếp
    const [formData, setFormData] = useState({
        channelId: null,
        code: '',
        name: '',
        status: 1, // 1: Đang dùng, 0: Không dùng
        lockHint: 0,
        numberDate: 0,
        percentDiscount: 0,
        percentCommission: 0,
        percentVTUT: 0,
        isVAT: 0,
        usePriceNet: 0
    });

    useEffect(() => {
        fetchChannels();
    }, []);

    const fetchChannels = async () => {
        try {
            const res = await axios.get(BASE_URL);
            setChannels(res.data);
        } catch (error) {
            console.error("Lỗi tải dữ liệu:", error);
        }
    };

    // Hàm xử lý khi gõ chữ/số
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    // Hàm xử lý riêng cho Checkbox (0 hoặc 1)
    const handleCheckboxChange = (e) => {
        const { name, checked } = e.target;
        setFormData({ ...formData, [name]: checked ? 1 : 0 });
    };

    // Mở popup Thêm mới
    const handleAdd = () => {
        setFormData({
            channelId: null, code: '', name: '', status: 1,
            lockHint: 0, numberDate: 0, percentDiscount: 0, percentCommission: 0,
            percentVTUT: 0, isVAT: 0, usePriceNet: 0
        });
        setIsModalOpen(true);
    };

    // Mở popup Sửa
    const handleEdit = (channel) => {
        setFormData({
            channelId: channel.channelId,
            code: channel.code || '',
            name: channel.name || '',
            status: channel.status !== undefined ? channel.status : 1,
            lockHint: channel.lockHint || 0,
            numberDate: channel.numberDate || 0,
            percentDiscount: channel.percentDiscount || 0,
            percentCommission: channel.percentCommission || 0,
            percentVTUT: channel.percentVTUT || 0,
            isVAT: channel.isVAT || 0,
            usePriceNet: channel.usePriceNet || 0
        });
        setIsModalOpen(true);
    };

    // Lưu dữ liệu
    const handleSave = async () => {
        if (!formData.code || !formData.name) {
            alert("Mã kênh và Tên gọi không được để trống!");
            return;
        }
        try {
            await axios.post(`${BASE_URL}/save`, formData);
            alert("Lưu thành công!");
            setIsModalOpen(false);
            fetchChannels();
        } catch (error) {
            console.error("Lỗi lưu dữ liệu:", error);
            alert("Lỗi khi lưu, vui lòng kiểm tra xem Mã kênh có bị trùng không.");
        }
    };

    // Xóa
    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc muốn xóa kênh này không?")) {
            try {
                await axios.delete(`${BASE_URL}/${id}`);
                alert("Xóa thành công!");
                fetchChannels();
            } catch (error) {
                alert("Lỗi khi xóa!");
            }
        }
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Danh mục Kênh Phát Sóng</h2>
                <button onClick={handleAdd} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded shadow">
                    + Thêm mới Kênh
                </button>
            </div>

            {/* BẢNG DANH SÁCH */}
            <div className="bg-white rounded-lg shadow overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-100 text-gray-700">
                            <th className="p-3 border-b border-gray-200">Mã kênh</th>
                            <th className="p-3 border-b border-gray-200">Tên gọi</th>
                            <th className="p-3 border-b border-gray-200">Chiết khấu (%)</th>
                            <th className="p-3 border-b border-gray-200">Hoa hồng (%)</th>
                            <th className="p-3 border-b border-gray-200">Tình trạng</th>
                            <th className="p-3 border-b border-gray-200">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {channels.map((c) => (
                            <tr key={c.channelId} className="hover:bg-gray-50">
                                <td className="p-3 border-b border-gray-200 font-semibold">{c.code}</td>
                                <td className="p-3 border-b border-gray-200">{c.name}</td>
                                <td className="p-3 border-b border-gray-200">{c.percentDiscount}</td>
                                <td className="p-3 border-b border-gray-200">{c.percentCommission}</td>
                                <td className="p-3 border-b border-gray-200">
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${c.status === 1 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                        {c.status === 1 ? 'Đang dùng' : 'Ngừng dùng'}
                                    </span>
                                </td>
                                <td className="p-3 border-b border-gray-200">
                                    <button onClick={() => handleEdit(c)} className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded mr-2">Sửa</button>
                                    <button onClick={() => handleDelete(c.channelId)} className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded">Xóa</button>
                                </td>
                            </tr>
                        ))}
                        {channels.length === 0 && (
                            <tr><td colSpan="6" className="p-6 text-center text-gray-500">Chưa có dữ liệu kênh</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* POPUP (MODAL) NHẬP LIỆU */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-[800px] overflow-hidden">
                        {/* Header của Popup giống thiết kế của sếp */}
                        <div className="bg-[#004f9f] text-white p-4">
                            <h3 className="text-xl font-bold">Chi tiết Kênh</h3>
                            <p className="text-sm opacity-80 mt-1">
                                Kênh: {formData.code ? `[${formData.code}] ${formData.name}` : 'Đang thêm mới...'}
                            </p>
                        </div>

                        {/* Body 2 cột */}
                        <div className="p-6 grid grid-cols-2 gap-8">
                            
                            {/* CỘT TRÁI */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2">
                                    <label className="w-24 font-medium text-sm">Mã kênh:</label>
                                    <input type="text" name="code" value={formData.code} onChange={handleChange} className="flex-1 border rounded p-1.5 focus:outline-blue-500" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-24 font-medium text-sm">Tên gọi:</label>
                                    <input type="text" name="name" value={formData.name} onChange={handleChange} className="flex-1 border rounded p-1.5 focus:outline-blue-500" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-24 font-medium text-sm">Tình trạng:</label>
                                    <select name="status" value={formData.status} onChange={handleChange} className="flex-1 border rounded p-1.5 focus:outline-blue-500">
                                        <option value={1}>1- Đang sử dụng</option>
                                        <option value={0}>0- Không sử dụng</option>
                                    </select>
                                </div>

                                {/* Khung khóa dữ liệu */}
                                <div className="mt-4 border rounded p-3 bg-gray-50 relative pt-6">
                                    <div className="absolute top-[-10px] left-3 bg-gray-50 px-1 flex items-center gap-1">
                                        <input type="checkbox" name="lockHint" id="lockHint" checked={formData.lockHint === 1} onChange={handleCheckboxChange} />
                                        <label htmlFor="lockHint" className="text-sm font-medium">Khoá dữ liệu</label>
                                    </div>
                                    <div className="flex items-center gap-2 justify-center mt-2">
                                        <label className="text-sm">Khoá spot trước ngày hiện tại</label>
                                        <input type="number" name="numberDate" value={formData.numberDate} onChange={handleChange} disabled={formData.lockHint === 0} className="w-16 border rounded p-1 text-center" />
                                        <span className="text-sm">Ngày</span>
                                    </div>
                                </div>
                            </div>

                            {/* CỘT PHẢI */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <label className="w-24 font-medium text-sm">% Chiết khấu:</label>
                                    <input type="number" step="0.1" name="percentDiscount" value={formData.percentDiscount} onChange={handleChange} className="flex-1 border rounded p-1.5 focus:outline-blue-500 text-right" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-24 font-medium text-sm">% Hoa hồng:</label>
                                    <input type="number" step="0.1" name="percentCommission" value={formData.percentCommission} onChange={handleChange} className="flex-1 border rounded p-1.5 focus:outline-blue-500 text-right" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-24 font-medium text-sm">% VTUT:</label>
                                    <input type="number" step="0.1" name="percentVTUT" value={formData.percentVTUT} onChange={handleChange} className="flex-1 border rounded p-1.5 focus:outline-blue-500 text-right" />
                                </div>
                                
                                <div className="flex items-center gap-2 mt-4 pl-1">
                                    <label className="w-24 font-medium text-sm">Chưa VAT:</label>
                                    <input type="checkbox" name="isVAT" checked={formData.isVAT === 1} onChange={handleCheckboxChange} className="w-4 h-4" />
                                </div>

                                <div className="flex items-start gap-2 pl-1 mt-2">
                                    <label className="w-24 font-medium text-sm">Cách tính:</label>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <input type="checkbox" name="usePriceNet" id="usePriceNet" checked={formData.usePriceNet === 1} onChange={handleCheckboxChange} className="w-4 h-4" />
                                            <label htmlFor="usePriceNet" className="text-sm font-medium">Dùng giá Net để tính chiết khấu</label>
                                        </div>
                                        <p className="text-xs text-gray-500 italic mt-1">(Dùng cho các kênh tính chiết khấu từ giá NET)</p>
                                    </div>
                                </div>
                            </div>

                        </div>

                        {/* Footer Buttons */}
                        <div className="bg-gray-100 p-4 flex justify-end gap-3 border-t">
                            <button onClick={() => setIsModalOpen(false)} className="px-5 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded font-medium">Đóng lại</button>
                            <button onClick={handleSave} className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium">Lưu dữ liệu</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChannelManagement;