import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api/tape-name-tns';
const TAPE_URL = 'http://localhost:8080/api/tapes';

const TapeNameTNSManagement = () => {
    const [tnsList, setTnsList] = useState([]);
    const [tapes, setTapes] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    const [formData, setFormData] = useState({
        tapeNameId: null, tapeId: '', model: '', camping: '', description: ''
    });

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        try {
            const [resTns, resTapes] = await Promise.all([
                axios.get(BASE_URL), axios.get(TAPE_URL)
            ]);
            setTnsList(resTns.data);
            setTapes(resTapes.data);
        } catch (error) { console.error("Lỗi tải dữ liệu TNS:", error); }
    };

    const getTapeName = (id) => {
        if (!id) return <span className="text-slate-400 italic">Trống</span>;
        const tape = tapes.find(t => t.tapeId == id);
        return tape ? `${tape.name} (${tape.code})` : id;
    };

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleAdd = () => {
        setFormData({ tapeNameId: null, tapeId: '', model: '', camping: '', description: '' });
        setIsModalOpen(true);
    };

    const handleEdit = (item) => {
        setFormData({
            tapeNameId: item.tapeNameId,
            tapeId: item.tapeId || '',
            model: item.model || '',
            camping: item.camping || '',
            description: item.description || ''
        });
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        const tId = parseInt(formData.tapeId);
        if (!tId || isNaN(tId)) return alert("Vui lòng chọn Băng hình!");

        try {
            const payload = { ...formData, tapeId: tId };
            await axios.post(`${BASE_URL}/save`, payload);
            alert("Lưu dữ liệu TNS thành công!");
            setIsModalOpen(false); fetchData();
        } catch (error) { alert("Lỗi khi ghi nhận dữ liệu TNS!"); }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa cấu hình TNS này?")) {
            await axios.delete(`${BASE_URL}/${id}`); fetchData();
        }
    };

    return (
        <div className="p-6 bg-slate-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-800">Quản lý Tên Băng Theo TNS</h2>
                <button onClick={handleAdd} className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2 px-4 rounded shadow">
                    + Thêm Tên Theo TNS
                </button>
            </div>

            <div className="bg-white rounded-lg shadow overflow-x-auto border">
                <table className="w-full text-left text-sm min-w-[900px]">
                    <thead className="bg-slate-100 border-b">
                        <tr>
                            <th className="p-3.5">Băng Hình Nội Bộ</th>
                            <th className="p-3.5">Mã Model (TNS)</th>
                            <th className="p-3.5">Chiến dịch (Camping)</th>
                            <th className="p-3.5">Mô tả chi tiết</th>
                            <th className="p-3.5 text-center">Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {tnsList.map((item, index) => (
                            <tr key={item.tapeNameId || index} className="hover:bg-slate-50">
                                <td className="p-3.5 text-indigo-600 font-semibold">{getTapeName(item.tapeId)}</td>
                                <td className="p-3.5 font-medium text-slate-900">{item.model || '---'}</td>
                                <td className="p-3.5 text-emerald-600 font-medium">{item.camping || '---'}</td>
                                <td className="p-3.5 text-slate-500 max-w-xs truncate">{item.description}</td>
                                <td className="p-3.5 text-center whitespace-nowrap">
                                    <button onClick={() => handleEdit(item)} className="bg-blue-500 text-white text-xs px-3 py-1.5 rounded mr-2">Sửa</button>
                                    <button onClick={() => handleDelete(item.tapeNameId)} className="bg-rose-500 text-white text-xs px-3 py-1.5 rounded">Xóa</button>
                                </td>
                            </tr>
                        ))}
                        {tnsList.length === 0 && (
                            <tr><td colSpan="5" className="p-8 text-center text-slate-400 italic">Chưa có dữ liệu đồng bộ TNS.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-[650px] overflow-hidden">
                        <div className="bg-[#004f9f] text-white p-4"><h3 className="font-bold">Chi tiết cấu hình Tên theo TNS</h3></div>
                        
                        <div className="p-6 grid grid-cols-2 gap-5">
                            <div className="space-y-4">
                                <div><label className="block text-sm font-semibold mb-1 text-indigo-700">Chọn Băng hình (*):</label>
                                    <select name="tapeId" value={formData.tapeId} onChange={handleChange} className="w-full border rounded p-2 text-sm focus:outline-blue-500 bg-indigo-50">
                                        <option value="">-- Chọn Băng hình --</option>
                                        {tapes.map((t, idx) => <option key={`tns-sel-${t.tapeId || idx}`} value={t.tapeId}>{t.name} ({t.code})</option>)}
                                    </select>
                                </div>
                                <div><label className="block text-sm font-semibold mb-1">Mã Model:</label>
                                    <input type="text" name="model" value={formData.model} onChange={handleChange} className="w-full border rounded p-2 text-sm focus:outline-blue-500" />
                                </div>
                                <div><label className="block text-sm font-semibold mb-1 text-emerald-700">Chiến dịch quảng cáo (Camping):</label>
                                    <input type="text" name="camping" value={formData.camping} onChange={handleChange} className="w-full border rounded p-2 text-sm focus:outline-blue-500 bg-emerald-50/30" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold mb-1">Mô tả hoặc Tên riêng theo TNS:</label>
                                <textarea name="description" value={formData.description} onChange={handleChange} className="w-full border rounded p-2 text-sm focus:outline-blue-500" rows="6" placeholder="Nhập tên gọi hoặc mô tả đối chiếu của TNS..."></textarea>
                            </div>
                        </div>

                        <div className="bg-slate-50 p-4 flex justify-end gap-3 border-t">
                            <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-slate-200 text-sm rounded font-medium">Đóng</button>
                            <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white text-sm rounded font-medium shadow">Lưu dữ liệu</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TapeNameTNSManagement;