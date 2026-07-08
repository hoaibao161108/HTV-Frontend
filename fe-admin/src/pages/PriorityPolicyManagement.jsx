import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Star, ListOrdered, Edit, Trash2, X, Plus, Search, CheckCircle2, XCircle, Info, ShieldAlert, Percent, Coins } from 'lucide-react';

const API_POLICY = 'http://localhost:8080/api/priority-policies';
const API_DETAIL = 'http://localhost:8080/api/priority-policy-details';

const PriorityPolicyManagement = () => {
    // ==== STATE: TAB 1 (CHÍNH SÁCH) ====
    const [policies, setPolicies] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('policy');
    
    // Thêm State Tìm kiếm
    const [searchTerm, setSearchTerm] = useState('');

    const [formData, setFormData] = useState({ 
        priorityId: null, code: '', name: '', description: '', status: 1 
    });

    // ==== STATE: TAB 2 (HẠNG MỤC ƯU TIÊN) ====
    const [details, setDetails] = useState([]);
    const [isDetailFormOpen, setIsDetailFormOpen] = useState(false);
    const [detailFormData, setDetailFormData] = useState({
        priorityDetailId: null, priorityId: '', positions: 1, price: 0, unit: 0, type: 0, description: ''
    });

    useEffect(() => { loadData(); }, []);

    const loadData = async () => { 
        try { setPolicies((await axios.get(API_POLICY)).data); } catch(e) { console.error(e); } 
    };

    const fetchDetails = async (priorityId) => {
        try {
            const res = await axios.get(API_DETAIL);
            setDetails(res.data.filter(d => d.priorityId === priorityId));
        } catch (e) { setDetails([]); }
    };

    // ================= HANDLER TAB 1 (CHÍNH SÁCH) =================
    const handleSave = async () => {
        if (!formData.code || !formData.name) return alert("Vui lòng nhập đầy đủ Mã và Tên chính sách!");
        try {
            await axios.post(`${API_POLICY}/save`, { ...formData, status: parseInt(formData.status) });
            alert("Lưu chính sách thành công!"); 
            setIsModalOpen(false); 
            loadData();
        } catch (error) { alert("Lỗi khi lưu dữ liệu!"); }
    };

    const handleEdit = (item) => {
        setFormData({ ...item, priorityId: item.priorityId || item.id });
        fetchDetails(item.priorityId || item.id);
        setActiveTab('policy'); 
        setIsModalOpen(true); 
        setIsDetailFormOpen(false);
    };

    // ================== HÀM XÓA ĐÃ ĐƯỢC BẮT LỖI RÀNG BUỘC ==================
    const handleDelete = async (id) => { 
        if(window.confirm("CẢNH BÁO: Bạn có chắc chắn muốn xóa chính sách này?")) { 
            try {
                await axios.delete(`${API_POLICY}/${id}`); 
                alert("Xóa chính sách thành công!");
                loadData(); 
            } catch (error) {
                // Bắt lỗi khi Backend trả về mã lỗi do vướng khóa ngoại (Conlict DELETE)
                console.error("Lỗi khi xóa chính sách:", error);
                alert("KHÔNG THỂ XÓA! \nChính sách này đang chứa các 'Hạng mục chi tiết'. Vui lòng bấm vào 'CHI TIẾT CS', xóa hết các Hạng mục ưu tiên bên trong trước khi xóa chính sách này.");
            }
        } 
    };

    // ================= HANDLER TAB 2 (HẠNG MỤC ƯU TIÊN) =================
    const handleDetailChange = (e) => setDetailFormData({ ...detailFormData, [e.target.name]: e.target.value });

    const handleAddDetail = () => {
        setDetailFormData({ priorityDetailId: null, priorityId: formData.priorityId, positions: 1, price: 0, unit: 0, type: 0, description: '' });
        setIsDetailFormOpen(true);
    };

    const handleEditDetail = (item) => { 
        setDetailFormData({ ...item, priorityDetailId: item.priorityDetailId || item.id }); 
        setIsDetailFormOpen(true); 
    };

    const handleSaveDetail = async () => {
        if (!detailFormData.positions || detailFormData.price === '') return alert("Vui lòng nhập Vị trí và Giá trị!");
        try {
            const payload = {
                ...detailFormData, 
                priorityId: formData.priorityId,
                positions: parseInt(detailFormData.positions) || 0,
                type: parseInt(detailFormData.type) || 0,
                price: parseFloat(detailFormData.price) || 0,
                unit: parseInt(detailFormData.unit) || 0
            };
            await axios.post(`${API_DETAIL}/save`, payload);
            alert("Lưu hạng mục ưu tiên thành công!"); 
            setIsDetailFormOpen(false); 
            fetchDetails(formData.priorityId);
        } catch (e) { alert("Lỗi lưu hạng mục ưu tiên!"); }
    };

    const handleDeleteDetail = async (id) => { 
        if (window.confirm("Xóa hạng mục này?")) { 
            try {
                await axios.delete(`${API_DETAIL}/${id}`); 
                fetchDetails(formData.priorityId); 
            } catch (e) {
                alert("Lỗi khi xóa hạng mục!");
            }
        } 
    };

    // Thuật toán Lọc tìm kiếm
    const filteredPolicies = policies.filter(p => 
        (p.code && p.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (p.name && p.name.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // === GIAO DIỆN CHUẨN PREMIUM ===
    return (
        <div className="p-6 bg-slate-50 min-h-screen font-sans">
            {/* --- HEADER KHU VỰC --- */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-amber-500 p-2.5 rounded-xl text-white shadow-md">
                        <Star size={24} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Chính sách Giá Ưu Tiên</h2>
                        <p className="text-sm text-slate-600 font-medium mt-0.5">Thiết lập quy tắc phụ thu và chính sách giá theo vị trí Spot</p>
                    </div>
                </div>
                <button 
                    onClick={() => { setFormData({ priorityId: null, code: '', name: '', description: '', status: 1 }); setActiveTab('policy'); setIsModalOpen(true); setIsDetailFormOpen(false); }}
                    className="bg-amber-500 hover:bg-amber-600 transition-all duration-200 text-white px-5 py-2.5 rounded-xl shadow-md font-bold flex items-center gap-2 max-w-max"
                >
                    <Plus size={20} strokeWidth={2.5} /> Thêm Chính Sách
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
                        placeholder="Tìm kiếm theo mã, tên chính sách..." 
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all font-medium text-sm shadow-sm"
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
                                <th className="px-6 py-4">Mã CS</th>
                                <th className="px-6 py-4">Tên Chính Sách</th>
                                <th className="px-6 py-4">Mô tả</th>
                                <th className="px-6 py-4 text-center">Trạng Thái</th>
                                <th className="px-6 py-4 text-center w-40">Hành động</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-sm">
                            {filteredPolicies.map((item, i) => (
                                <tr key={item.priorityId || item.id || i} className="hover:bg-amber-50/60 transition-colors group">
                                    <td className="px-6 py-4">
                                        <span className="font-bold text-slate-900 bg-slate-100 px-3 py-1.5 rounded-md border border-slate-300">
                                            {item.code}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-bold text-amber-700">{item.name}</td>
                                    <td className="px-6 py-4 text-slate-600 max-w-[300px] truncate" title={item.description}>
                                        {item.description || <span className="text-slate-400 italic">Không có mô tả</span>}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        {item.status === 1 ? (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold border border-emerald-200">
                                                <CheckCircle2 size={14} /> Đang áp dụng
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-xs font-bold border border-slate-300">
                                                Tạm ngưng
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex items-center justify-center gap-2 opacity-90 group-hover:opacity-100 transition-opacity">
                                            <button 
                                                onClick={() => handleEdit(item)} 
                                                className="bg-white border-2 border-amber-200 text-amber-700 hover:bg-amber-500 hover:text-white hover:border-amber-500 px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-2"
                                            >
                                                CHI TIẾT CS
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(item.priorityId || item.id)} 
                                                className="p-2 text-rose-500 hover:bg-rose-100 rounded-lg transition-colors border border-transparent hover:border-rose-200" 
                                                title="Xóa Chính Sách"
                                            >
                                                <Trash2 size={18} strokeWidth={2.5}/>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredPolicies.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                                        <ShieldAlert size={48} className="mx-auto mb-3 opacity-30" />
                                        <p className="font-semibold text-base">Không tìm thấy Chính Sách Ưu Tiên nào.</p>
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
                                <Star size={20} className="text-amber-400"/> 
                                Chính Sách: <span className="text-amber-300 font-extrabold">{formData.name || 'Đang tạo mới...'}</span>
                            </h3>
                            <button onClick={()=>setIsModalOpen(false)} className="hover:bg-slate-700 hover:text-rose-400 p-1.5 rounded-lg transition-colors">
                                <X size={24} strokeWidth={2.5}/>
                            </button>
                        </div>

                        {/* THANH ĐIỀU HƯỚNG TABS */}
                        <div className="flex bg-slate-50 border-b border-slate-200 px-6 pt-2 shrink-0 overflow-x-auto hide-scrollbar">
                            <button 
                                onClick={()=>{setActiveTab('policy'); setIsDetailFormOpen(false);}} 
                                className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all whitespace-nowrap border-b-2 ${
                                    activeTab === 'policy' 
                                    ? 'border-amber-500 text-amber-600 bg-white rounded-t-lg' 
                                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-t-lg'
                                }`}
                            >
                                <Info size={16}/> 1. Thông tin Chung
                            </button>
                            
                            {formData.priorityId && (
                                <button 
                                    onClick={()=>setActiveTab('items')} 
                                    className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all whitespace-nowrap border-b-2 ${
                                        activeTab === 'items' 
                                        ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-lg' 
                                        : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-t-lg'
                                    }`}
                                >
                                    <ListOrdered size={16}/> 2. Hạng mục Ưu tiên (Vị trí)
                                </button>
                            )}
                        </div>

                        {/* NỘI DUNG TABS */}
                        <div className="p-8 overflow-y-auto flex-1 bg-white min-h-[400px]">
                            
                            {/* ================= TAB 1: THÔNG TIN CHUNG ================= */}
                            {activeTab === 'policy' && (
                                <div className="animate-in fade-in duration-300">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                        <div>
                                            <label className="block text-sm font-bold text-slate-800 mb-1.5">Mã Chính sách <span className="text-rose-600">*</span></label>
                                            <input type="text" name="code" value={formData.code} onChange={e=>setFormData({...formData, code: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none font-bold text-slate-900 text-sm shadow-sm uppercase" placeholder="VD: VIP01" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-slate-800 mb-1.5">Trạng thái áp dụng</label>
                                            <select name="status" value={formData.status} onChange={e=>setFormData({...formData, status: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none font-bold text-slate-900 text-sm shadow-sm cursor-pointer">
                                                <option value={1}>1 - Đang áp dụng</option>
                                                <option value={0}>0 - Tạm ngưng</option>
                                            </select>
                                        </div>
                                    </div>
                                    
                                    <div className="mb-6">
                                        <label className="block text-sm font-bold text-slate-800 mb-1.5">Tên Chính Sách <span className="text-rose-600">*</span></label>
                                        <input type="text" name="name" value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none font-bold text-slate-900 text-sm shadow-sm" placeholder="Nhập tên chính sách..." />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-slate-800 mb-1.5">Mô tả chi tiết / Ghi chú</label>
                                        <textarea name="description" value={formData.description} onChange={e=>setFormData({...formData, description: e.target.value})} rows="4" className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none font-medium text-slate-700 text-sm shadow-sm resize-none" placeholder="Chi tiết điều kiện áp dụng..."></textarea>
                                    </div>
                                    
                                    <div className="flex justify-end gap-3 mt-6 pt-5 border-t border-slate-100">
                                        <button onClick={()=>setIsModalOpen(false)} className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold rounded-lg shadow-sm transition-colors text-sm">
                                            Đóng lại
                                        </button>
                                        <button onClick={handleSave} className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg shadow-md transition-colors text-sm flex items-center gap-2">
                                            <Edit size={16}/> Lưu CS Ưu Tiên
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* ================= TAB 2: HẠNG MỤC ƯU TIÊN ================= */}
                            {activeTab === 'items' && (
                                <div className="animate-in fade-in duration-300 h-full">
                                    {!isDetailFormOpen ? (
                                        <div className="flex flex-col h-full">
                                            <div className="flex justify-between items-center mb-4">
                                                <h4 className="font-bold text-indigo-800 flex items-center gap-2"><ListOrdered size={20}/> Các hạng mục phụ thu / khuyến mãi</h4>
                                                <button onClick={handleAddDetail} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-md flex items-center gap-2 transition-colors">
                                                    <Plus size={16}/> Thêm Hạng Mục
                                                </button>
                                            </div>
                                            
                                            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex-1">
                                                <table className="w-full text-sm text-left whitespace-nowrap">
                                                    <thead className="bg-indigo-50 border-b border-indigo-100 text-indigo-800 uppercase font-extrabold text-xs">
                                                        <tr>
                                                            <th className="p-4">Vị trí áp dụng</th>
                                                            <th className="p-4 text-center">Cách tính (Type)</th>
                                                            <th className="p-4 text-right">Giá trị / Mức giá</th>
                                                            <th className="p-4 text-center w-32">Thao tác</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-slate-100">
                                                        {details.map((pd, i) => (
                                                            <tr key={i} className="hover:bg-indigo-50/30 transition-colors group">
                                                                <td className="p-4 font-black text-indigo-700">
                                                                    Vị trí {pd.positions}
                                                                </td>
                                                                <td className="p-4 text-center">
                                                                    <span className={`px-3 py-1.5 rounded-md text-xs font-bold border ${pd.type === 0 ? 'bg-blue-100 text-blue-700 border-blue-200' : pd.type === 1 ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-emerald-100 text-emerald-700 border-emerald-200'}`}>
                                                                        {pd.type === 0 ? '% Mức giá chỉ định' : pd.type === 1 ? '% Mức giá của Spot' : 'Giá trị cụ thể'}
                                                                    </span>
                                                                </td>
                                                                <td className="p-4 font-black text-rose-600 text-right text-base">
                                                                    {new Intl.NumberFormat('vi-VN').format(pd.price)} <span className="text-xs text-rose-400 font-bold ml-1">(Mức: {pd.unit})</span>
                                                                </td>
                                                                <td className="p-4 text-center">
                                                                    <div className="flex items-center justify-center gap-2 opacity-90 group-hover:opacity-100 transition-opacity">
                                                                        <button onClick={()=>handleEditDetail(pd)} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-md transition-colors" title="Sửa hạng mục"><Edit size={16} strokeWidth={2.5}/></button>
                                                                        <button onClick={()=>handleDeleteDetail(pd.priorityDetailId || pd.id)} className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-md transition-colors" title="Xóa hạng mục"><Trash2 size={16} strokeWidth={2.5}/></button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                        {details.length === 0 && (
                                                            <tr><td colSpan="4" className="p-12 text-center text-slate-400 font-medium">Chưa có hạng mục ưu tiên nào.</td></tr>
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="bg-white border-2 border-indigo-100 rounded-2xl p-8 shadow-sm relative max-w-2xl mx-auto">
                                            <h4 className="font-extrabold text-indigo-800 mb-6 border-b border-indigo-100 pb-3 flex items-center gap-2">
                                                <ListOrdered size={20} className="text-indigo-600"/> Cấu hình Hạng Mục Ưu Tiên
                                            </h4>
                                            
                                            <div className="grid grid-cols-2 gap-6 mb-6">
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Vị trí áp dụng (Positions) <span className="text-rose-600">*</span></label>
                                                    <input type="number" name="positions" value={detailFormData.positions} onChange={handleDetailChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-indigo-700 text-sm shadow-sm" placeholder="VD: 1, 2..." />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Mức đơn vị (Unit)</label>
                                                    <input type="number" name="unit" value={detailFormData.unit} onChange={handleDetailChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-700 text-sm shadow-sm" placeholder="Nhập mức (dạng số)" />
                                                </div>
                                            </div>

                                            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 mb-6 space-y-5">
                                                <div>
                                                    <label className="block text-sm font-bold text-blue-800 mb-1.5">Cách tính toán (Type)</label>
                                                    <select name="type" value={detailFormData.type} onChange={handleDetailChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-900 text-sm shadow-sm cursor-pointer">
                                                        <option value={0}>0 - Tính theo % mức giá chỉ định</option>
                                                        <option value={1}>1 - Tính theo % mức giá của Spot</option>
                                                        <option value={2}>2 - Cấu hình giá trị cụ thể</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-rose-600 mb-1.5">Giá trị phụ thu / Phần trăm (Price) <span className="text-rose-500">*</span></label>
                                                    <div className="relative">
                                                        <input type="number" name="price" value={detailFormData.price} onChange={handleDetailChange} className="w-full pl-4 pr-12 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none font-black text-rose-600 text-lg shadow-sm z-10" placeholder="0" />
                                                        <span className="absolute right-3 top-3 text-slate-400">
                                                            {parseInt(detailFormData.type) === 2 ? <Coins size={20}/> : <Percent size={20}/>}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-slate-500 font-medium mt-2 italic">Nhập số tiền VNĐ (nếu chọn type 2) hoặc tỷ lệ % (nếu chọn type 0, 1).</p>
                                                </div>
                                            </div>
                                            
                                            <div className="flex justify-end gap-3 pt-5 border-t border-slate-100">
                                                <button onClick={()=>setIsDetailFormOpen(false)} className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg font-bold text-sm shadow-sm transition-colors">Hủy</button>
                                                <button onClick={handleSaveDetail} className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-sm shadow-md transition-colors flex items-center gap-2">
                                                    <Edit size={16}/> Lưu Hạng Mục Ưu Tiên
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

export default PriorityPolicyManagement;