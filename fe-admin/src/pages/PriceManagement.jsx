import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { DollarSign, ListOrdered, Edit, Trash2, X, Plus, Search, CheckCircle2, XCircle, Info, Calendar, FileText } from 'lucide-react';

const API_PRICE = 'http://localhost:8080/api/prices';
const API_PRICE_DETAIL = 'http://localhost:8080/api/price-details';

const PriceManagement = () => {
    // ==== TAB 1: BẢNG GIÁ ====
    const [prices, setPrices] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('detail');
    
    // Thêm State Tìm kiếm
    const [searchTerm, setSearchTerm] = useState('');

    const [formData, setFormData] = useState({ priceId: null, code: '', name: '', description: '', status: 1, effectDate: '' });

    // ==== TAB 2: HẠNG MỤC GIÁ (PRICE DETAIL) ====
    const [priceDetails, setPriceDetails] = useState([]);
    const [isDetailFormOpen, setIsDetailFormOpen] = useState(false);
    const [detailFormData, setDetailFormData] = useState({
        priceDetailId: null, priceId: '', minDur: 0, maxDur: 0, unit: 'VNĐ', type: 0, amount: 0
    });

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        try { setPrices((await axios.get(API_PRICE)).data); } catch (e) { console.error(e); }
    };

    const fetchDetails = async (priceId) => {
        try {
            const res = await axios.get(API_PRICE_DETAIL);
            setPriceDetails(res.data.filter(d => d.priceId === priceId));
        } catch (e) { setPriceDetails([]); }
    };

    // --- HANDLER TAB 1 ---
    const handleSave = async () => {
        if (!formData.code || !formData.name) return alert("Nhập đủ Mã và Tên!");
        try {
            await axios.post(`${API_PRICE}/save`, { ...formData, effectDate: formData.effectDate ? `${formData.effectDate}T00:00:00` : null });
            alert("Lưu thành công!"); setIsModalOpen(false); loadData();
        } catch (e) { alert("Lỗi lưu dữ liệu!"); }
    };
    
    const handleEdit = (item) => {
        setFormData({ ...item, effectDate: item.effectDate?.substring(0, 10) || '' });
        fetchDetails(item.priceId);
        setActiveTab('detail'); setIsModalOpen(true); setIsDetailFormOpen(false);
    };
    
    const handleDelete = async (id) => { 
        if (window.confirm("CẢNH BÁO: Xóa bảng giá này sẽ ảnh hưởng đến các cấu hình đang liên kết. Tiếp tục?")) { 
            await axios.delete(`${API_PRICE}/${id}`); 
            loadData(); 
        } 
    };

    // --- HANDLER TAB 2 ---
    const handleDetailChange = (e) => setDetailFormData({ ...detailFormData, [e.target.name]: e.target.value });
    
    const handleAddDetail = () => {
        setDetailFormData({ priceDetailId: null, priceId: formData.priceId, minDur: 0, maxDur: 0, unit: 'VNĐ', type: 0, amount: 0 });
        setIsDetailFormOpen(true);
    };
    
    const handleEditDetail = (item) => { 
        setDetailFormData({ ...item, priceDetailId: item.priceDetailId || item.id }); 
        setIsDetailFormOpen(true); 
    };
    
    const handleSaveDetail = async () => {
        if (!detailFormData.amount) return alert("Vui lòng nhập số tiền!");
        try {
            await axios.post(`${API_PRICE_DETAIL}/save`, {
                ...detailFormData, priceId: formData.priceId,
                minDur: parseInt(detailFormData.minDur), maxDur: parseInt(detailFormData.maxDur),
                type: parseInt(detailFormData.type), amount: parseFloat(detailFormData.amount)
            });
            alert("Lưu hạng mục giá thành công!"); setIsDetailFormOpen(false); fetchDetails(formData.priceId);
        } catch (e) { alert("Lỗi lưu hạng mục!"); }
    };
    
    const handleDeleteDetail = async (id) => { 
        if (window.confirm("Xóa hạng mục này?")) { 
            await axios.delete(`${API_PRICE_DETAIL}/${id}`); 
            fetchDetails(formData.priceId); 
        } 
    };

    // Thuật toán Lọc tìm kiếm
    const filteredPrices = prices.filter(p => 
        (p.code && p.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (p.name && p.name.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // === GIAO DIỆN CHUẨN PREMIUM ===
    return (
        <div className="p-6 bg-slate-50 min-h-screen font-sans">
            {/* --- HEADER KHU VỰC --- */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-emerald-600 p-2.5 rounded-xl text-white shadow-md">
                        <DollarSign size={24} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Danh mục Bảng Giá Gốc</h2>
                        <p className="text-sm text-slate-600 font-medium mt-0.5">Quản lý khung giá cơ sở và các hạng mục tính tiền chi tiết</p>
                    </div>
                </div>
                <button 
                    onClick={() => { setFormData({ priceId: null, code: '', name: '', description: '', status: 1, effectDate: '' }); setActiveTab('detail'); setIsModalOpen(true); setIsDetailFormOpen(false); }}
                    className="bg-emerald-600 hover:bg-emerald-700 transition-all duration-200 text-white px-5 py-2.5 rounded-xl shadow-md font-bold flex items-center gap-2 max-w-max"
                >
                    <Plus size={20} strokeWidth={2.5} /> Thêm Bảng Giá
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
                        placeholder="Tìm kiếm theo mã, tên bảng giá..." 
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all font-medium text-sm shadow-sm"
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
                                <th className="px-6 py-4">Mã Bảng Giá</th>
                                <th className="px-6 py-4">Tên Bảng Giá</th>
                                <th className="px-6 py-4">Ngày Áp Dụng</th>
                                <th className="px-6 py-4 text-center">Trạng Thái</th>
                                <th className="px-6 py-4 text-center w-40">Hành động</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-sm">
                            {filteredPrices.map(p => (
                                <tr key={p.priceId} className="hover:bg-emerald-50/60 transition-colors group">
                                    <td className="px-6 py-4">
                                        <span className="font-bold text-slate-900 bg-slate-100 px-3 py-1.5 rounded-md border border-slate-300">
                                            {p.code}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-bold text-emerald-700">{p.name}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2 text-slate-600 font-semibold">
                                            <Calendar size={16} className="text-slate-400"/>
                                            {p.effectDate?.substring(0, 10) || <span className="text-slate-400 italic">Chưa xác định</span>}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        {p.status === 1 ? (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold border border-emerald-200">
                                                <CheckCircle2 size={14} /> Đang dùng
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-xs font-bold border border-slate-300">
                                                Ngừng SD
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex items-center justify-center gap-2 opacity-90 group-hover:opacity-100 transition-opacity">
                                            <button 
                                                onClick={() => handleEdit(p)} 
                                                className="bg-white border-2 border-emerald-200 text-emerald-700 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-2"
                                            >
                                                CẤU HÌNH CHI TIẾT
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(p.priceId)} 
                                                className="p-2 text-rose-500 hover:bg-rose-100 rounded-lg transition-colors border border-transparent hover:border-rose-200" 
                                                title="Xóa Bảng Giá"
                                            >
                                                <Trash2 size={18} strokeWidth={2.5}/>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredPrices.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                                        <DollarSign size={48} className="mx-auto mb-3 opacity-30" />
                                        <p className="font-semibold text-base">Không tìm thấy Bảng Giá nào.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* --- MODAL ĐA NHIỆM (TABS) CHUẨN PREMIUM --- */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200 border border-slate-200">
                        
                        {/* Modal Header */}
                        <div className="bg-slate-800 p-5 text-white flex justify-between items-center shrink-0 border-b border-slate-700">
                            <h3 className="font-bold text-lg flex items-center gap-2">
                                <DollarSign size={20} className="text-emerald-400"/> 
                                Hồ Sơ Bảng Giá: <span className="text-emerald-300 font-extrabold">{formData.name || 'Đang tạo mới...'}</span>
                            </h3>
                            <button onClick={()=>setIsModalOpen(false)} className="hover:bg-slate-700 hover:text-rose-400 p-1.5 rounded-lg transition-colors">
                                <X size={24} strokeWidth={2.5}/>
                            </button>
                        </div>

                        {/* THANH ĐIỀU HƯỚNG TABS */}
                        <div className="flex bg-slate-50 border-b border-slate-200 px-6 pt-2 shrink-0 overflow-x-auto hide-scrollbar">
                            <button 
                                onClick={()=>{setActiveTab('detail'); setIsDetailFormOpen(false);}} 
                                className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all whitespace-nowrap border-b-2 ${
                                    activeTab === 'detail' 
                                    ? 'border-emerald-600 text-emerald-700 bg-white rounded-t-lg' 
                                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-t-lg'
                                }`}
                            >
                                <Info size={16}/> 1. Thông tin Chung
                            </button>
                            
                            {formData.priceId && (
                                <button 
                                    onClick={()=>setActiveTab('items')} 
                                    className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all whitespace-nowrap border-b-2 ${
                                        activeTab === 'items' 
                                        ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-lg' 
                                        : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-t-lg'
                                    }`}
                                >
                                    <ListOrdered size={16}/> 2. Hạng mục Chi tiết
                                </button>
                            )}
                        </div>

                        {/* NỘI DUNG TABS */}
                        <div className="p-8 overflow-y-auto flex-1 bg-white min-h-[400px]">
                            
                            {/* ================= TAB 1: THÔNG TIN CHUNG ================= */}
                            {activeTab === 'detail' && (
                                <div className="animate-in fade-in duration-300">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                        <div>
                                            <label className="block text-sm font-bold text-slate-800 mb-1.5">Mã Bảng Giá <span className="text-rose-600">*</span></label>
                                            <input type="text" name="code" value={formData.code} onChange={e=>setFormData({...formData, code: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-slate-900 text-sm shadow-sm uppercase" placeholder="VD: BG_2025" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-800 mb-1.5">Tên Bảng Giá <span className="text-rose-600">*</span></label>
                                            <input type="text" name="name" value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-slate-900 text-sm shadow-sm" placeholder="VD: Bảng giá chuẩn..." />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                        <div>
                                            <label className="block text-sm font-bold text-slate-800 mb-1.5">Ngày Áp Dụng</label>
                                            <input type="date" name="effectDate" value={formData.effectDate} onChange={e=>setFormData({...formData, effectDate: e.target.value})} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-medium text-slate-900 text-sm shadow-sm" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-800 mb-1.5">Trạng thái</label>
                                            <select name="status" value={formData.status} onChange={e=>setFormData({...formData, status: e.target.value})} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-slate-900 text-sm shadow-sm">
                                                <option value={1}>1 - Đang sử dụng</option>
                                                <option value={0}>0 - Ngừng sử dụng</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-800 mb-1.5">Mô tả thêm / Ghi chú</label>
                                        <textarea name="description" value={formData.description} onChange={e=>setFormData({...formData, description: e.target.value})} rows="3" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-medium text-slate-700 text-sm shadow-sm resize-none" placeholder="Ghi chú thêm..."></textarea>
                                    </div>
                                    
                                    <div className="flex justify-end gap-3 mt-6 pt-5 border-t border-slate-100">
                                        <button onClick={()=>setIsModalOpen(false)} className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold rounded-lg shadow-sm transition-colors text-sm">
                                            Đóng lại
                                        </button>
                                        <button onClick={handleSave} className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-md transition-colors text-sm flex items-center gap-2">
                                            <Edit size={16}/> Lưu Bảng Giá Gốc
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* ================= TAB 2: HẠNG MỤC CHI TIẾT ================= */}
                            {activeTab === 'items' && (
                                <div className="animate-in fade-in duration-300 h-full">
                                    {!isDetailFormOpen ? (
                                        <div className="flex flex-col h-full">
                                            <div className="flex justify-between items-center mb-4">
                                                <h4 className="font-bold text-indigo-800 flex items-center gap-2"><ListOrdered size={20}/> Danh sách các Nấc tính tiền</h4>
                                                <button onClick={handleAddDetail} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-md flex items-center gap-2 transition-colors">
                                                    <Plus size={16}/> Thêm Nấc Giá
                                                </button>
                                            </div>
                                            
                                            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex-1">
                                                <table className="w-full text-sm text-left whitespace-nowrap">
                                                    <thead className="bg-indigo-50 border-b border-indigo-100 text-indigo-800 uppercase font-extrabold text-xs">
                                                        <tr>
                                                            <th className="p-4">Khung thời lượng (Giây)</th>
                                                            <th className="p-4 text-center">Thuật toán / Cách tính</th>
                                                            <th className="p-4 text-right">Đơn giá quy định</th>
                                                            <th className="p-4 text-center w-32">Thao tác</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-slate-100">
                                                        {priceDetails.map((pd, i) => (
                                                            <tr key={i} className="hover:bg-indigo-50/30 transition-colors group">
                                                                <td className="p-4 font-bold text-slate-800">
                                                                    Từ <span className="text-indigo-600">{pd.minDur}s</span> đến <span className="text-indigo-600">{pd.maxDur}s</span>
                                                                </td>
                                                                <td className="p-4 text-center">
                                                                    <span className={`px-3 py-1.5 rounded-md text-xs font-bold ${pd.type === 1 ? 'bg-amber-100 text-amber-700 border border-amber-200' : 'bg-blue-100 text-blue-700 border border-blue-200'}`}>
                                                                        {pd.type === 1 ? 'Quy tắc tam suất' : 'Đơn giá cố định'}
                                                                    </span>
                                                                </td>
                                                                <td className="p-4 font-black text-rose-600 text-right text-base">
                                                                    {new Intl.NumberFormat('vi-VN').format(pd.amount)} <span className="text-xs text-rose-400 font-bold">{pd.unit}</span>
                                                                </td>
                                                                <td className="p-4 text-center">
                                                                    <div className="flex items-center justify-center gap-2 opacity-90 group-hover:opacity-100 transition-opacity">
                                                                        <button onClick={()=>handleEditDetail(pd)} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-md transition-colors" title="Sửa nấc giá"><Edit size={16} strokeWidth={2.5}/></button>
                                                                        <button onClick={()=>handleDeleteDetail(pd.priceDetailId || pd.id)} className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-md transition-colors" title="Xóa nấc giá"><Trash2 size={16} strokeWidth={2.5}/></button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                        {priceDetails.length === 0 && (
                                                            <tr><td colSpan="4" className="p-12 text-center text-slate-400 font-medium">Chưa có nấc giá nào được thiết lập.</td></tr>
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="bg-white border-2 border-indigo-100 rounded-2xl p-8 shadow-sm relative max-w-2xl mx-auto">
                                            <h4 className="font-extrabold text-indigo-800 mb-6 border-b border-indigo-100 pb-3 flex items-center gap-2">
                                                <ListOrdered size={20} className="text-indigo-600"/> Cấu hình Nấc Tính Tiền
                                            </h4>
                                            
                                            <div className="grid grid-cols-2 gap-6 mb-6">
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Thời lượng Tối thiểu (s)</label>
                                                    <div className="relative">
                                                        <input type="number" name="minDur" value={detailFormData.minDur} onChange={handleDetailChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-indigo-700 text-sm shadow-sm" />
                                                        <span className="absolute right-4 top-3 text-sm font-bold text-slate-400">giây</span>
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Thời lượng Tối đa (s)</label>
                                                    <div className="relative">
                                                        <input type="number" name="maxDur" value={detailFormData.maxDur} onChange={handleDetailChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-indigo-700 text-sm shadow-sm" />
                                                        <span className="absolute right-4 top-3 text-sm font-bold text-slate-400">giây</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 mb-6 space-y-5">
                                                <div>
                                                    <label className="block text-sm font-bold text-blue-800 mb-1.5">Thuật toán tính tiền (Type)</label>
                                                    <select name="type" value={detailFormData.type} onChange={handleDetailChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-900 text-sm shadow-sm">
                                                        <option value={0}>0 - Đơn giá cố định (Không nhân chia)</option>
                                                        <option value={1}>1 - Tính theo quy tắc Tam suất</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-rose-600 mb-1.5">Số tiền quy định (Amount) <span className="text-rose-500">*</span></label>
                                                    <div className="flex">
                                                        <input type="number" name="amount" value={detailFormData.amount} onChange={handleDetailChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-l-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none font-black text-rose-600 text-lg shadow-sm z-10" />
                                                        <input type="text" name="unit" value={detailFormData.unit} onChange={handleDetailChange} className="w-24 px-4 py-2.5 bg-slate-100 border-y border-r border-slate-300 rounded-r-lg font-bold text-slate-600 text-center shadow-sm outline-none" placeholder="Đơn vị" />
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <div className="flex justify-end gap-3 pt-5 border-t border-slate-100">
                                                <button onClick={()=>setIsDetailFormOpen(false)} className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg font-bold text-sm shadow-sm transition-colors">Hủy</button>
                                                <button onClick={handleSaveDetail} className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-sm shadow-md transition-colors flex items-center gap-2">
                                                    <Edit size={16}/> Lưu Hạng Mục Giá
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PriceManagement;