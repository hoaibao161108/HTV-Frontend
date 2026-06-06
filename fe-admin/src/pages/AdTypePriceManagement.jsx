import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api/ad-type-prices';
const ADTYPE_URL = 'http://localhost:8080/api/ad-types';
const PRICE_URL = 'http://localhost:8080/api/prices'; // Dự phòng cho bảng Price

const AdTypePriceManagement = () => {
    const [adTypePrices, setAdTypePrices] = useState([]);
    const [adTypes, setAdTypes] = useState([]);
    const [prices, setPrices] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    const [formData, setFormData] = useState({
        adTypePriceId: null,
        code: '',
        name: '',
        adTypeId: '',
        priceId: '',
        description: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const resAdPrices = await axios.get(BASE_URL);
            setAdTypePrices(resAdPrices.data);

            const resAdTypes = await axios.get(ADTYPE_URL);
            setAdTypes(resAdTypes.data);

            // Bắt lỗi nhẹ nhàng nếu API Price chưa tồn tại
            try {
                const resPrices = await axios.get(PRICE_URL);
                setPrices(resPrices.data);
            } catch (err) {
                console.warn("Chưa có API Prices, bỏ qua load danh sách Price.");
            }
        } catch (error) {
            console.error("Lỗi tải dữ liệu:", error);
        }
    };

    const getAdTypeName = (id) => {
        if (!id) return <span className="text-slate-400 italic">-- Chưa chọn --</span>;
        const type = adTypes.find(t => t.adTypeId == id);
        return type ? type.name : `ID: ${id}`;
    };

    const getPriceName = (id) => {
        if (!id) return <span className="text-slate-400 italic">-- Chưa chọn --</span>;
        const price = prices.find(p => p.priceId == id);
        return price ? price.name : `ID: ${id}`;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleAdd = () => {
        setFormData({ adTypePriceId: null, code: '', name: '', adTypeId: '', priceId: '', description: '' });
        setIsModalOpen(true);
    };

    const handleEdit = (item) => {
        setFormData({
            adTypePriceId: item.adTypePriceId,
            code: item.code || '',
            name: item.name || '',
            adTypeId: item.adTypeId || '',
            priceId: item.priceId || '',
            description: item.description || ''
        });
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        if (!formData.code || !formData.name) {
            alert("Vui lòng nhập Mã và Tên bảng giá!");
            return;
        }
        try {
            const payload = {
                ...formData,
                adTypeId: formData.adTypeId ? parseInt(formData.adTypeId) : null,
                priceId: formData.priceId ? parseInt(formData.priceId) : null
            };
            await axios.post(`${BASE_URL}/save`, payload);
            alert("Lưu dữ liệu thành công!");
            setIsModalOpen(false);
            fetchData();
        } catch (error) {
            console.error("Lỗi khi lưu:", error);
            alert("Lỗi khi lưu! Có thể Mã đã bị trùng.");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa Bảng giá này không?")) {
            try {
                await axios.delete(`${BASE_URL}/${id}`);
                alert("Xóa thành công!");
                fetchData();
            } catch (error) {
                console.error("Lỗi khi xóa:", error);
            }
        }
    };

    return (
        <div className="p-6 bg-slate-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-800">Cấu hình Bảng giá theo Loại băng</h2>
                <button onClick={handleAdd} className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold py-2 px-4 rounded shadow">
                    + Thêm Cấu hình mới
                </button>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden border border-slate-200">
                <table className="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr className="bg-slate-100 text-slate-700 font-semibold border-b">
                            <th className="p-3.5">Mã</th>
                            <th className="p-3.5">Tên bảng giá</th>
                            <th className="p-3.5">Loại băng hình</th>
                            <th className="p-3.5">Bảng giá tham chiếu</th>
                            <th className="p-3.5">Mô tả</th>
                            <th className="p-3.5 text-center">Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {adTypePrices.map((item) => (
                            <tr key={item.adTypePriceId} className="hover:bg-slate-50">
                                <td className="p-3.5 font-semibold text-slate-900">{item.code}</td>
                                <td className="p-3.5">{item.name}</td>
                                <td className="p-3.5 text-indigo-600 font-medium">{getAdTypeName(item.adTypeId)}</td>
                                <td className="p-3.5 text-blue-600 font-medium">{getPriceName(item.priceId)}</td>
                                <td className="p-3.5 max-w-xs truncate">{item.description}</td>
                                <td className="p-3.5 text-center whitespace-nowrap">
                                    <button onClick={() => handleEdit(item)} className="bg-blue-500 text-white text-xs px-3 py-1.5 rounded mr-2">Sửa</button>
                                    <button onClick={() => handleDelete(item.adTypePriceId)} className="bg-rose-500 text-white text-xs px-3 py-1.5 rounded">Xóa</button>
                                </td>
                            </tr>
                        ))}
                        {adTypePrices.length === 0 && (
                            <tr><td colSpan="6" className="p-8 text-center text-slate-400 italic">Chưa có dữ liệu cấu hình.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-[700px] overflow-hidden">
                        <div className="bg-[#004f9f] text-white p-4"><h3 className="font-bold">Chi tiết Bảng giá theo Loại băng</h3></div>
                        
                        <div className="p-6 grid grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div><label className="block text-sm font-semibold mb-1">Mã (*):</label>
                                    <input type="text" name="code" value={formData.code} onChange={handleChange} className="w-full border rounded p-2 text-sm focus:outline-blue-500" />
                                </div>
                                <div><label className="block text-sm font-semibold mb-1">Tên bảng giá (*):</label>
                                    <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full border rounded p-2 text-sm focus:outline-blue-500" />
                                </div>
                                <div><label className="block text-sm font-semibold mb-1">Mô tả:</label>
                                    <textarea name="description" value={formData.description} onChange={handleChange} className="w-full border rounded p-2 text-sm focus:outline-blue-500" rows="2"></textarea>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div><label className="block text-sm font-semibold mb-1 text-indigo-700">Loại băng hình:</label>
                                    <select name="adTypeId" value={formData.adTypeId} onChange={handleChange} className="w-full border rounded p-2 text-sm focus:outline-blue-500 bg-indigo-50">
                                        <option value="">-- Chọn Loại băng hình --</option>
                                        {adTypes.map(t => (
                                            <option key={t.adTypeId} value={t.adTypeId}>{t.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div><label className="block text-sm font-semibold mb-1 text-blue-700">Bảng giá tham chiếu:</label>
                                    <select name="priceId" value={formData.priceId} onChange={handleChange} className="w-full border rounded p-2 text-sm focus:outline-blue-500 bg-blue-50">
                                        <option value="">-- Chọn Bảng giá --</option>
                                        {prices.map(p => (
                                            <option key={p.priceId} value={p.priceId}>{p.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-50 p-4 flex justify-end gap-3 border-t">
                            <button onClick={() => setIsModalOpen(false)} className="px-5 py-2 bg-slate-200 text-sm font-medium rounded">Đóng lại</button>
                            <button onClick={handleSave} className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded shadow">Lưu cấu hình</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdTypePriceManagement;