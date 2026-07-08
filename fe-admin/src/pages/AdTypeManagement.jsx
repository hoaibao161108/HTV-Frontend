import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Film, Plus, Search, Edit, Trash2, X, Info, DollarSign, Settings, ListPlus } from 'lucide-react';

const ADTYPE_URL = 'http://localhost:8080/api/ad-types';
const ADTYPE_PRICE_URL = 'http://localhost:8080/api/ad-type-prices';

const AdTypeManagement = () => {
    const [adTypes, setAdTypes] = useState([]);
    
    // State tìm kiếm
    const [searchTerm, setSearchTerm] = useState('');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('detail'); 
    const [formData, setFormData] = useState({ adTypeId: null, code: '', name: '', description: '' });

    const [subPrices, setSubPrices] = useState([]);
    const [isPriceFormOpen, setIsPriceFormOpen] = useState(false);
    const [priceFormData, setPriceFormData] = useState({ id: null, code: '', name: '', priceId: '', description: '' });

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        try {
            const res = await axios.get(ADTYPE_URL);
            setAdTypes(res.data);
        } catch (error) { console.error("Lỗi tải Loại băng:", error); }
    };

    const fetchPrices = async (typeId) => {
        try {
            const res = await axios.get(ADTYPE_PRICE_URL);
            const filtered = res.data.filter(p => p.adTypeId === typeId);
            setSubPrices(filtered);
        } catch (error) { console.error("Lỗi tải Bảng giá:", error); }
    };

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleAdd = () => {
        setFormData({ adTypeId: null, code: '', name: '', description: '' });
        setActiveTab('detail');
        setIsModalOpen(true);
        setIsPriceFormOpen(false);
    };

    const handleEdit = (item) => {
        const id = item.adTypeId || item.id;
        setFormData({ ...item, adTypeId: id });
        setActiveTab('detail');
        setIsModalOpen(true);
        setIsPriceFormOpen(false);
        fetchPrices(id);
    };

    const handleSave = async () => {
        if (!formData.code || !formData.name) return alert("Nhập Mã và Tên Loại băng!");
        try {
            await axios.post(`${ADTYPE_URL}/save`, formData);
            alert("Lưu thông tin Loại băng thành công!");
            setIsModalOpen(false); 
            fetchData();
        } catch (error) { alert("Lỗi lưu dữ liệu!"); }
    };

    // BỔ SUNG HÀM XÓA LOẠI BĂNG HÌNH (CHA)
    const handleDelete = async (id) => {
        if (window.confirm("CẢNH BÁO: Bạn có chắc chắn muốn xóa Loại Băng Hình này? Toàn bộ cấu hình giá bên trong cũng sẽ bị ảnh hưởng!")) {
            try {
                await axios.delete(`${ADTYPE_URL}/${id}`);
                alert("Xóa Loại Băng Hình thành công!");
                fetchData();
            } catch (error) {
                console.error("Lỗi khi xóa:", error);
                alert("Không thể xóa! Loại băng này có thể đang bị ràng buộc dữ liệu ở các bảng khác.");
            }
        }
    };

    const handlePriceChange = (e) => setPriceFormData({ ...priceFormData, [e.target.name]: e.target.value });

    const handleAddPrice = () => {
        setPriceFormData({ id: null, code: '', name: '', priceId: '', description: '' });
        setIsPriceFormOpen(true);
    };

    const handleEditPrice = (priceItem) => {
        setPriceFormData({ ...priceItem, priceId: priceItem.priceId || '' });
        setIsPriceFormOpen(true);
    };

    const handleSavePrice = async () => {
        if (!priceFormData.code || !priceFormData.name || !priceFormData.priceId) {
            return alert("Vui lòng nhập đầy đủ Mã, Tên và chọn Bảng giá tham chiếu!");
        }
        try {
            const payload = { 
                ...priceFormData, 
                adTypeId: formData.adTypeId,
                priceId: parseInt(priceFormData.priceId)
            };
            await axios.post(`${ADTYPE_PRICE_URL}/save`, payload);
            alert("Lưu cấu hình giá thành công!");
            setIsPriceFormOpen(false);
            fetchPrices(formData.adTypeId);
        } catch (error) { alert("Lỗi lưu bảng giá!"); }
    };

    const handleDeletePrice = async (priceId) => {
        if(window.confirm("Bạn có chắc muốn xóa cấu hình giá này?")) {
            try {
                await axios.delete(`${ADTYPE_PRICE_URL}/${priceId}`);
                fetchPrices(formData.adTypeId);
            } catch (e) { alert("Lỗi xóa dữ liệu!"); }
        }
    };

    // Lọc tìm kiếm
    const filteredAdTypes = adTypes.filter(a => 
        (a.code && a.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (a.name && a.name.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="p-6 bg-slate-50 min-h-screen font-sans">
            {/* --- HEADER KHU VỰC --- */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-md">
                        <Film size={24} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Loại Băng Hình</h2>
                        <p className="text-sm text-slate-600 font-medium mt-0.5">Quản lý định dạng băng và thiết lập cấu hình giá</p>
                    </div>
                </div>
                <button 
                    onClick={handleAdd}
                    className="bg-indigo-600 hover:bg-indigo-700 transition-all duration-200 text-white px-5 py-2.5 rounded-xl shadow-md font-bold flex items-center gap-2 max-w-max"
                >
                    <Plus size={20} strokeWidth={2.5} /> Thêm Loại Băng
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
                        placeholder="Tìm kiếm theo mã, tên loại băng..." 
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-medium text-sm shadow-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* --- BẢNG HIỂN THỊ DANH SÁCH CHA --- */}
            <div className="bg-white rounded-b-xl shadow-md border border-slate-300 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap">
                        <thead className="bg-slate-100 border-b border-slate-300 text-slate-800 text-xs uppercase tracking-wider font-extrabold">
                            <tr>
                                <th className="px-6 py-4">Mã Loại</th>
                                <th className="px-6 py-4">Tên Loại Băng Hình</th>
                                <th className="px-6 py-4">Mô tả</th>
                                <th className="px-6 py-4 text-center">Hành động</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-sm">
                            {filteredAdTypes.map(a => (
                                <tr key={a.adTypeId || a.id} className="hover:bg-indigo-50/60 transition-colors group">
                                    <td className="px-6 py-4">
                                        <span className="font-bold text-slate-900 bg-slate-100 px-3 py-1.5 rounded-md border border-slate-300">
                                            {a.code}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-bold text-indigo-700">{a.name}</td>
                                    <td className="px-6 py-4 text-slate-600 max-w-[300px] truncate" title={a.description}>
                                        {a.description || <span className="text-slate-400 italic">Chưa có mô tả</span>}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <button 
                                                onClick={()=>handleEdit(a)} 
                                                className="bg-white border-2 border-indigo-200 text-indigo-700 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-2"
                                            >
                                                <Settings size={16}/> CHI TIẾT & BẢNG GIÁ
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(a.adTypeId || a.id)} 
                                                className="p-2 text-rose-500 hover:bg-rose-100 rounded-lg transition-colors border border-transparent hover:border-rose-200" 
                                                title="Xóa Loại Băng"
                                            >
                                                <Trash2 size={18} strokeWidth={2.5}/>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredAdTypes.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="px-6 py-12 text-center text-slate-500">
                                        <Film size={48} className="mx-auto mb-3 opacity-30" />
                                        <p className="font-semibold text-base">Không tìm thấy Loại Băng Hình nào.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* --- MODAL POPUP MASTER-DETAIL --- */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col border border-slate-200 animate-in zoom-in-95 duration-200">
                        
                        {/* Modal Header */}
                        <div className="bg-slate-800 p-5 text-white flex justify-between items-center shrink-0 border-b border-slate-700">
                            <h3 className="font-bold text-lg flex items-center gap-2">
                                <Settings size={20} className="text-indigo-400"/> 
                                Cấu hình Loại Băng: <span className="text-indigo-300 font-extrabold">{formData.name || 'Thêm mới'}</span>
                            </h3>
                            <button onClick={()=>setIsModalOpen(false)} className="hover:bg-slate-700 hover:text-rose-400 p-1.5 rounded-lg transition-colors">
                                <X size={24} strokeWidth={2.5}/>
                            </button>
                        </div>

                        {/* THANH ĐIỀU HƯỚNG TABS */}
                        <div className="flex bg-slate-50 border-b border-slate-200 px-6 pt-2 shrink-0">
                            <button 
                                onClick={()=>{setActiveTab('detail'); setIsPriceFormOpen(false);}} 
                                className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all border-b-2 ${
                                    activeTab === 'detail' 
                                    ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-lg' 
                                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-t-lg'
                                }`}
                            >
                                <Info size={16}/> 1. Chi tiết Loại Băng
                            </button>
                            
                            {(formData.adTypeId) && (
                                <button 
                                    onClick={()=>setActiveTab('price')} 
                                    className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all border-b-2 ${
                                        activeTab === 'price' 
                                        ? 'border-emerald-600 text-emerald-700 bg-white rounded-t-lg' 
                                        : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-t-lg'
                                    }`}
                                >
                                    <DollarSign size={16}/> 2. Bảng giá theo loại
                                </button>
                            )}
                        </div>

                        {/* NỘI DUNG TABS */}
                        <div className="p-8 overflow-y-auto flex-1 bg-white min-h-[400px]">
                            
                            {/* ================= TAB 1: CHI TIẾT LOẠI BĂNG ================= */}
                            {activeTab === 'detail' && (
                                <div className="space-y-6 animate-in fade-in duration-300">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-bold text-slate-800 mb-1.5">Mã Loại <span className="text-rose-600">*</span></label>
                                            <input type="text" name="code" value={formData.code} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all outline-none font-bold text-slate-900 text-sm shadow-sm uppercase" placeholder="VD: BANG01" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-800 mb-1.5">Tên Loại Băng Hình <span className="text-rose-600">*</span></label>
                                            <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all outline-none font-bold text-slate-900 text-sm shadow-sm" placeholder="Nhập tên..." />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-800 mb-1.5">Mô tả thêm</label>
                                        <textarea name="description" value={formData.description} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all outline-none font-medium text-slate-700 text-sm shadow-sm resize-none" rows="4" placeholder="Nhập ghi chú chi tiết..."></textarea>
                                    </div>
                                    
                                    <div className="flex justify-end gap-3 mt-6 pt-5 border-t border-slate-100">
                                        <button onClick={()=>setIsModalOpen(false)} className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold rounded-lg shadow-sm transition-colors text-sm">
                                            Đóng lại
                                        </button>
                                        <button onClick={handleSave} className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md transition-colors text-sm flex items-center gap-2">
                                            <Edit size={16}/> Lưu Thông Tin Loại Băng
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* ================= TAB 2: BẢNG GIÁ ================= */}
                            {activeTab === 'price' && (
                                <div className="animate-in fade-in duration-300 h-full">
                                    {!isPriceFormOpen ? (
                                        <div className="flex flex-col h-full">
                                            <div className="flex justify-between items-center mb-4">
                                                <h4 className="font-bold text-slate-800 flex items-center gap-2"><ListPlus size={20} className="text-emerald-600"/> Danh sách Cấu hình Bảng giá</h4>
                                                <button onClick={handleAddPrice} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold text-sm shadow flex items-center gap-2 transition-colors">
                                                    <Plus size={16}/> Thêm cấu hình giá
                                                </button>
                                            </div>
                                            
                                            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex-1">
                                                <table className="w-full text-sm text-left whitespace-nowrap">
                                                    <thead className="bg-emerald-50/50 border-b border-slate-200 text-slate-700 uppercase font-extrabold text-xs">
                                                        <tr>
                                                            <th className="p-4">Mã</th>
                                                            <th className="p-4">Tên Bảng Giá (Ref)</th>
                                                            <th className="p-4 text-center">Tham chiếu ID</th>
                                                            <th className="p-4 text-center w-32">Hành động</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-slate-100">
                                                        {subPrices.map((p, i) => (
                                                            <tr key={i} className="hover:bg-slate-50 transition-colors group">
                                                                <td className="p-4 font-bold text-slate-800">{p.code}</td>
                                                                <td className="p-4 font-bold text-emerald-700">{p.name || p.priceName}</td>
                                                                <td className="p-4 text-center font-semibold text-slate-500 bg-slate-50/50">{p.priceId || '---'}</td>
                                                                <td className="p-4 text-center">
                                                                    <div className="flex items-center justify-center gap-2 opacity-90 group-hover:opacity-100 transition-opacity">
                                                                        <button onClick={()=>handleEditPrice(p)} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-md transition-colors" title="Sửa giá"><Edit size={16} strokeWidth={2.5}/></button>
                                                                        <button onClick={()=>handleDeletePrice(p.id || p.adTypePriceId)} className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-md transition-colors" title="Xóa giá"><Trash2 size={16} strokeWidth={2.5}/></button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                        {subPrices.length === 0 && (
                                                            <tr><td colSpan="4" className="p-12 text-center text-slate-400 italic font-medium">Chưa có cấu hình giá nào được thiết lập.</td></tr>
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="bg-white border-2 border-emerald-100 rounded-2xl p-8 shadow-sm relative max-w-2xl mx-auto">
                                            <h4 className="font-extrabold text-emerald-800 mb-6 border-b border-emerald-100 pb-3 flex items-center gap-2">
                                                <DollarSign size={20} className="text-emerald-600"/> Cập nhật chi tiết Cấu hình Giá
                                            </h4>
                                            
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Mã giá <span className="text-rose-600">*</span></label>
                                                    <input type="text" name="code" value={priceFormData.code} onChange={handlePriceChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white outline-none font-bold text-slate-900 text-sm shadow-sm" placeholder="VD: PRICE01" />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-emerald-800 mb-1.5">Áp dụng cho Loại Băng Hình:</label>
                                                    <select disabled className="w-full px-4 py-2.5 border border-emerald-200 rounded-lg bg-emerald-50 text-emerald-700 font-extrabold shadow-sm cursor-not-allowed text-sm">
                                                        <option>{formData.name}</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Tên Cấu hình giá <span className="text-rose-600">*</span></label>
                                                    <input type="text" name="name" value={priceFormData.name} onChange={handlePriceChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white outline-none font-bold text-slate-900 text-sm shadow-sm" placeholder="VD: Giá đặc biệt 2026..." />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Bảng giá tham chiếu (ID) <span className="text-rose-600">*</span></label>
                                                    <select name="priceId" value={priceFormData.priceId} onChange={handlePriceChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-bold text-emerald-700 text-sm shadow-sm">
                                                        <option value="">-- Chọn Bảng giá --</option>
                                                        <option value="1">1 - Bảng giá chuẩn 2025</option>
                                                        <option value="2">2 - Bảng giá giờ vàng</option>
                                                    </select>
                                                </div>
                                            </div>
                                            
                                            <div>
                                                <label className="block text-sm font-bold text-slate-800 mb-1.5">Ghi chú thêm</label>
                                                <textarea name="description" value={priceFormData.description} onChange={handlePriceChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white outline-none font-medium text-slate-700 text-sm shadow-sm resize-none" rows="3" placeholder="Điều kiện áp dụng..."></textarea>
                                            </div>
                                            
                                            <div className="flex justify-end gap-3 mt-8 pt-5 border-t border-slate-100">
                                                <button onClick={()=>setIsPriceFormOpen(false)} className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg font-bold text-sm shadow-sm transition-colors">Quay lại danh sách</button>
                                                <button onClick={handleSavePrice} className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-sm shadow-md transition-colors flex items-center gap-2">
                                                    <Edit size={16}/> Lưu cấu hình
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

export default AdTypeManagement;