import React, { useState, useEffect } from 'react';
import axios from 'axios';
// ĐÃ THÊM ICON "Save" VÀO ĐỂ KHÔNG BỊ SẬP TRANG NỮA
import { DollarSign, Plus, Search, Edit, Trash2, X, Tag, Clock, AlertCircle, Save } from 'lucide-react';

const API_PRICE = 'http://localhost:8080/api/prices'; 

const AdTypePriceManagement = () => {
    const [prices, setPrices] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    const [formData, setFormData] = useState({
        priceId: null,
        name: '',
        amount: '',
        minDur: '',
        maxDur: '',
        description: ''
    });

    useEffect(() => { 
        loadData(); 
    }, []);

    const loadData = async () => {
        try {
            // Tạm thời dùng Mock data để thiết kế giao diện, khi có Backend thì mở comment ra
            // const res = await axios.get(API_PRICE);
            // setPrices(res.data);
            
            setPrices([
                { priceId: 1, name: 'Giá Spot Thường (A)', amount: 5000000, minDur: 0, maxDur: 15, description: 'QC 15s khung giờ thường' },
                { priceId: 2, name: 'Giá Spot Ưu tiên 1', amount: 8500000, minDur: 16, maxDur: 30, description: 'QC 30s được ưu tiên xếp đầu' }
            ]);
        } catch (error) {
            console.error("Lỗi tải dữ liệu bảng giá:", error);
        }
    };

    // ================= HANDLERS =================
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleAdd = () => {
        setFormData({ priceId: null, name: '', amount: '', minDur: '', maxDur: '', description: '' });
        setIsModalOpen(true);
    };

    const handleEdit = (item) => {
        setFormData({ ...item });
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        if (!formData.name || !formData.amount || formData.minDur === '' || formData.maxDur === '') {
            return alert("Vui lòng nhập đầy đủ các thông tin có dấu (*)!");
        }

        try {
            const payload = {
                ...formData,
                amount: parseFloat(formData.amount),
                minDur: parseInt(formData.minDur),
                maxDur: parseInt(formData.maxDur)
            };
            
            // await axios.post(`${API_PRICE}/save`, payload);
            alert("Lưu thông tin Bảng giá thành công!");
            setIsModalOpen(false);
            loadData(); 
        } catch (error) { 
            alert("Lỗi khi lưu dữ liệu!"); 
        }
    };

    const handleDelete = async (id) => {
        if(window.confirm("CẢNH BÁO: Bạn có chắc chắn muốn xóa Bảng giá này?")) {
            try { 
                // await axios.delete(`${API_PRICE}/${id}`); 
                alert("Đã xóa Bảng giá!");
                loadData(); 
            } catch (error) { 
                alert("Không thể xóa lúc này!"); 
            }
        }
    };

    const filteredPrices = prices.filter(p => 
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-6 bg-slate-50 min-h-screen font-sans">
            {/* HEADER ĐỒNG BỘ MÀU BLUE VỚI HỆ THỐNG */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-blue-600 p-2.5 rounded-xl text-white shadow-md">
                        <DollarSign size={24} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-extrabold text-slate-900">Quản lý Bảng Giá (Ad Type Pricing)</h2>
                        <p className="text-sm text-slate-600 font-medium mt-0.5">Thiết lập đơn giá theo phân loại và thời lượng</p>
                    </div>
                </div>
                <button onClick={handleAdd} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl shadow-md font-bold flex items-center gap-2 max-w-max">
                    <Plus size={20} strokeWidth={2.5} /> Thêm Bảng Giá Mới
                </button>
            </div>

            {/* TÌM KIẾM */}
            <div className="bg-white p-4 rounded-t-xl border-x border-t border-slate-300 flex items-center gap-3 shadow-sm">
                <div className="relative w-full md:w-96">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="text-slate-500" size={18} />
                    </div>
                    <input 
                        type="text" 
                        placeholder="Tìm kiếm theo Tên bảng giá..." 
                        className="w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm font-medium" 
                        value={searchTerm} 
                        onChange={(e) => setSearchTerm(e.target.value)} 
                    />
                </div>
            </div>

            {/* BẢNG DANH SÁCH */}
            <div className="bg-white rounded-b-xl shadow-md border border-slate-300 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap min-w-[1000px]">
                        <thead className="bg-slate-100 border-b border-slate-300 text-slate-800 text-xs uppercase font-extrabold">
                            <tr>
                                <th className="px-6 py-4">Tên Bảng Giá</th>
                                <th className="px-6 py-4 text-center">Thời Lượng Băng (Min - Max)</th>
                                <th className="px-6 py-4 text-right">Đơn giá (VNĐ)</th>
                                <th className="px-6 py-4">Ghi chú</th>
                                <th className="px-6 py-4 text-center w-32">Hành động</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-sm">
                            {filteredPrices.map(p => (
                                <tr key={p.priceId} className="hover:bg-blue-50/60 transition-colors group">
                                    <td className="px-6 py-4 font-bold text-slate-900 flex items-center gap-2">
                                        <Tag size={16} className="text-blue-500"/> 
                                        <span className="bg-slate-100 px-2 py-1 rounded-md border">{p.name}</span>
                                    </td>
                                    <td className="px-6 py-4 text-center text-slate-600 font-semibold border-x">
                                        <Clock size={14} className="inline mr-1 text-slate-400" />
                                        {p.minDur}s → {p.maxDur}s
                                    </td>
                                    <td className="px-6 py-4 text-right font-black text-blue-700 text-lg">
                                        {Number(p.amount).toLocaleString('vi-VN')} ₫
                                    </td>
                                    <td className="px-6 py-4 text-slate-500 truncate max-w-[200px]">{p.description}</td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <button onClick={() => handleEdit(p)} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg"><Edit size={18} strokeWidth={2.5}/></button>
                                            <button onClick={() => handleDelete(p.priceId)} className="p-2 text-rose-500 hover:bg-rose-100 rounded-lg"><Trash2 size={18} strokeWidth={2.5}/></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredPrices.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="p-10 text-center text-slate-500 font-medium">Chưa có dữ liệu bảng giá nào.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* MODAL FORM TẠO/SỬA BẢNG GIÁ (GIAO DIỆN CHUẨN) */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col border border-slate-200">
                        
                        <div className="bg-slate-800 p-5 text-white flex justify-between items-center border-b border-slate-700">
                            <h3 className="font-bold text-lg flex items-center gap-2">
                                <DollarSign size={20} className="text-blue-400"/> 
                                {formData.priceId ? 'Chỉnh sửa Bảng Giá' : 'Thêm Bảng Giá Mới'}
                            </h3>
                            <button onClick={()=>setIsModalOpen(false)} className="hover:bg-slate-700 hover:text-rose-400 p-1.5 rounded-lg"><X size={24} strokeWidth={2.5}/></button>
                        </div>

                        <div className="p-6 overflow-y-auto bg-slate-50/50 space-y-5">
                            <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg flex gap-3 text-blue-800 text-sm">
                                <AlertCircle className="shrink-0 text-blue-600 mt-0.5" size={18} />
                                <p>Đơn giá sẽ được áp dụng tự động khi nhân viên nhập mã Spot (VD: A, B, 1, 2) trên lưới Ma trận.</p>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-800 mb-1.5">Tên Phân Loại Bảng Giá *</label>
                                <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="VD: Giá Spot thường, Giá giờ vàng..." className="w-full px-4 py-2.5 bg-white border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-medium" />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Thời lượng tối thiểu (Giây) *</label>
                                    <input type="number" name="minDur" value={formData.minDur} onChange={handleChange} placeholder="VD: 0" className="w-full px-4 py-2.5 bg-white border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Thời lượng tối đa (Giây) *</label>
                                    <input type="number" name="maxDur" value={formData.maxDur} onChange={handleChange} placeholder="VD: 30" className="w-full px-4 py-2.5 bg-white border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-800 mb-1.5">Đơn giá phát sóng (VNĐ) *</label>
                                <div className="relative">
                                    <input type="number" name="amount" value={formData.amount} onChange={handleChange} placeholder="0" className="w-full pl-4 pr-14 py-2.5 bg-white border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-black text-blue-700 text-lg" />
                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">VNĐ</span>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-800 mb-1.5">Ghi chú thêm</label>
                                <textarea name="description" value={formData.description} onChange={handleChange} rows="2" className="w-full px-4 py-2.5 bg-white border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Thông tin đính kèm..."></textarea>
                            </div>
                        </div>

                        <div className="px-6 py-4 bg-white border-t border-slate-200 flex justify-end gap-3 rounded-b-2xl">
                            <button onClick={()=>setIsModalOpen(false)} className="px-5 py-2.5 text-sm bg-white border border-slate-300 hover:bg-slate-100 font-bold rounded-lg">Hủy bỏ</button>
                            <button onClick={handleSave} className="px-6 py-2.5 text-sm bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg flex items-center gap-2"><Save size={16}/> Lưu Bảng Giá</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdTypePriceManagement;