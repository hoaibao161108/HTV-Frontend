import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api/price-tape-customers';
const TAPE_URL = 'http://localhost:8080/api/tapes';
const CUSTOMER_URL = 'http://localhost:8080/api/customers';

const PriceTapeCustomerManagement = () => {
    const [prices, setPrices] = useState([]);
    const [tapes, setTapes] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    const [formData, setFormData] = useState({
        priceTapeId: null, tapeId: '', customerId: '', 
        priceAmount: 0, priorityAmount: 0, 
        dateStart: '', dateEnd: '', description: ''
    });

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        try {
            const [resPrices, resTapes, resCus] = await Promise.all([
                axios.get(BASE_URL), axios.get(TAPE_URL), axios.get(CUSTOMER_URL)
            ]);
            setPrices(resPrices.data);
            setTapes(resTapes.data);
            setCustomers(resCus.data);
        } catch (error) { console.error("Lỗi tải dữ liệu:", error); }
    };

    const getName = (list, idField, idValue, nameField) => {
        if (!idValue) return <span className="text-slate-400 italic">Trống</span>;
        const item = list.find(x => x[idField] == idValue);
        return item ? item[nameField] || item.name : idValue;
    };

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleAdd = () => {
        setFormData({ priceTapeId: null, tapeId: '', customerId: '', priceAmount: 0, priorityAmount: 0, dateStart: '', dateEnd: '', description: '' });
        setIsModalOpen(true);
    };

    const handleEdit = (item) => {
        setFormData({ ...item, 
            tapeId: item.tapeId || '', customerId: item.customerId || '',
            dateStart: item.dateStart ? item.dateStart.split('T')[0] : '',
            dateEnd: item.dateEnd ? item.dateEnd.split('T')[0] : ''
        });
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        const tId = parseInt(formData.tapeId);
        const cId = parseInt(formData.customerId);

        if (!tId || isNaN(tId)) return alert("Vui lòng chọn Băng hình hợp lệ!");
        if (!cId || isNaN(cId)) return alert("Vui lòng chọn Khách hàng hợp lệ!");

        try {
            const payload = { 
                ...formData, 
                tapeId: tId, customerId: cId,
                priceAmount: parseFloat(formData.priceAmount) || 0,
                priorityAmount: parseFloat(formData.priorityAmount) || 0,
                dateStart: formData.dateStart ? `${formData.dateStart}T00:00:00` : null,
                dateEnd: formData.dateEnd ? `${formData.dateEnd}T00:00:00` : null
            };
            
            await axios.post(`${BASE_URL}/save`, payload);
            alert("Lưu bảng giá thành công!");
            setIsModalOpen(false); fetchData();
        } catch (error) { alert("Lỗi lưu dữ liệu!"); }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Xóa Bảng giá này?")) {
            await axios.delete(`${BASE_URL}/${id}`); fetchData();
        }
    };

    // Hàm format tiền tệ VNĐ cho đẹp
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
    };

    return (
        <div className="p-6 bg-slate-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-800">Bảng Giá Theo Mã Băng</h2>
                <button onClick={handleAdd} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded shadow font-semibold text-sm">+ Thêm Bảng Giá</button>
            </div>

            <div className="bg-white rounded-lg shadow overflow-x-auto border">
                <table className="w-full text-left text-sm min-w-[1000px]">
                    <thead className="bg-slate-100 border-b">
                        <tr>
                            <th className="p-3">Băng Hình</th><th className="p-3">Khách Hàng</th>
                            <th className="p-3">Giá Cơ Bản</th><th className="p-3">Giá Ưu Tiên</th>
                            <th className="p-3">Từ Ngày</th><th className="p-3">Đến Ngày</th>
                            <th className="p-3 text-center">Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {prices.map(p => (
                            <tr key={p.priceTapeId} className="hover:bg-slate-50">
                                <td className="p-3 text-indigo-700 font-medium">{getName(tapes, 'tapeId', p.tapeId, 'name')}</td>
                                <td className="p-3 text-blue-700 font-medium">{getName(customers, 'customerId', p.customerId, 'displayName')}</td>
                                <td className="p-3 text-rose-600 font-bold">{formatCurrency(p.priceAmount)}</td>
                                <td className="p-3 text-emerald-600 font-bold">{formatCurrency(p.priorityAmount)}</td>
                                <td className="p-3 text-slate-500">{p.dateStart ? p.dateStart.substring(0,10) : ''}</td>
                                <td className="p-3 text-slate-500">{p.dateEnd ? p.dateEnd.substring(0,10) : ''}</td>
                                <td className="p-3 text-center whitespace-nowrap">
                                    <button onClick={()=>handleEdit(p)} className="bg-blue-500 text-white px-3 py-1.5 rounded text-xs mr-2">Sửa</button>
                                    <button onClick={()=>handleDelete(p.priceTapeId)} className="bg-rose-500 text-white px-3 py-1.5 rounded text-xs">Xóa</button>
                                </td>
                            </tr>
                        ))}
                        {prices.length === 0 && <tr><td colSpan="7" className="p-6 text-center text-slate-400">Chưa có dữ liệu bảng giá.</td></tr>}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg w-[700px] overflow-hidden">
                        <div className="bg-[#004f9f] text-white p-3 font-bold">Cấu hình Giá cho Băng Hình</div>
                        <div className="p-5 grid grid-cols-2 gap-5 text-sm">
                            <div className="space-y-4">
                                <div><label className="block mb-1 font-semibold text-indigo-700">Băng hình (*):</label>
                                    <select name="tapeId" value={formData.tapeId} onChange={handleChange} className="w-full border p-2 rounded bg-indigo-50">
                                        <option value="">-- Chọn Băng hình --</option>
                                        {tapes.map((t, index) => <option key={`t-${t.tapeId || t.id || index}`} value={t.tapeId || t.id}>{t.name} (Mã: {t.code})</option>)}
                                    </select>
                                </div>
                                <div><label className="block mb-1 font-semibold text-blue-700">Khách hàng (*):</label>
                                    <select name="customerId" value={formData.customerId} onChange={handleChange} className="w-full border p-2 rounded bg-blue-50">
                                        <option value="">-- Chọn Khách hàng --</option>
                                        {customers.map((c, index) => <option key={`c-${c.customerId || c.id || index}`} value={c.customerId || c.id}>{c.displayName || c.name}</option>)}
                                    </select>
                                </div>
                                <div><label className="block mb-1 font-semibold text-rose-700">Giá cơ bản (VNĐ):</label>
                                    <input type="number" name="priceAmount" value={formData.priceAmount} onChange={handleChange} className="w-full border p-2 rounded" />
                                </div>
                                <div><label className="block mb-1 font-semibold text-emerald-700">Giá ưu tiên (VNĐ):</label>
                                    <input type="number" name="priorityAmount" value={formData.priorityAmount} onChange={handleChange} className="w-full border p-2 rounded" />
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div><label className="block mb-1 font-semibold">Ngày bắt đầu áp dụng:</label>
                                    <input type="date" name="dateStart" value={formData.dateStart} onChange={handleChange} className="w-full border p-2 rounded" />
                                </div>
                                <div><label className="block mb-1 font-semibold">Ngày kết thúc:</label>
                                    <input type="date" name="dateEnd" value={formData.dateEnd} onChange={handleChange} className="w-full border p-2 rounded" />
                                </div>
                                <div><label className="block mb-1 font-semibold">Ghi chú thêm:</label>
                                    <textarea name="description" value={formData.description} onChange={handleChange} className="w-full border p-2 rounded" rows="4"></textarea>
                                </div>
                            </div>
                        </div>
                        <div className="p-3 bg-gray-50 flex justify-end gap-2 border-t">
                            <button onClick={()=>setIsModalOpen(false)} className="px-5 py-2 bg-gray-200 rounded font-medium text-sm">Hủy</button>
                            <button onClick={handleSave} className="px-5 py-2 bg-blue-600 text-white rounded font-medium text-sm">Lưu dữ liệu</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
export default PriceTapeCustomerManagement;