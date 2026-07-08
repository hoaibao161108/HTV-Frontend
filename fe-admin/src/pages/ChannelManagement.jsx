import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Tv, Plus, Search, Edit, Trash2, X, CheckCircle2, XCircle, Lock, Percent, Receipt, FileSignature } from 'lucide-react';

const BASE_URL = 'http://localhost:8080/api/channels';

const ChannelManagement = () => {
    // === LOGIC GIỮ NGUYÊN 100% ===
    const [channels, setChannels] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Thêm state tìm kiếm
    const [searchTerm, setSearchTerm] = useState('');
    
    const [formData, setFormData] = useState({
        channelId: null,
        code: '',
        name: '',
        status: 1, 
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
            channelId: null, code: '', name: '', status: 1,
            lockHint: 0, numberDate: 0, percentDiscount: 0, percentCommission: 0,
            percentVTUT: 0, isVAT: 0, usePriceNet: 0
        });
        setIsModalOpen(true);
    };

    const handleEdit = (channel) => {
        // BÍ KÍP: Dùng ...channel để copy các dữ liệu ngầm (Ngày tạo, người tạo...)
        setFormData({
            ...channel,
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

    // Thuật toán lọc tìm kiếm
    const filteredChannels = channels.filter(c => 
        (c.code && c.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (c.name && c.name.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // === GIAO DIỆN CHUẨN PREMIUM ===
    return (
        <div className="p-6 bg-slate-50 min-h-screen font-sans">
            {/* --- HEADER KHU VỰC --- */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-md">
                        <Tv size={24} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Kênh Phát Sóng</h2>
                        <p className="text-sm text-slate-600 font-medium mt-0.5">Quản lý danh sách kênh và thông số chiết khấu</p>
                    </div>
                </div>
                <button 
                    onClick={handleAdd}
                    className="bg-indigo-600 hover:bg-indigo-700 transition-all duration-200 text-white px-5 py-2.5 rounded-xl shadow-md font-bold flex items-center gap-2 max-w-max"
                >
                    <Plus size={20} strokeWidth={2.5} /> Thêm mới Kênh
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
                        placeholder="Tìm kiếm mã kênh, tên gọi..." 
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
                                <th className="px-6 py-4">Mã kênh</th>
                                <th className="px-6 py-4">Tên gọi</th>
                                <th className="px-6 py-4 text-center">Chiết khấu (%)</th>
                                <th className="px-6 py-4 text-center">Hoa hồng (%)</th>
                                <th className="px-6 py-4 text-center">Tình trạng</th>
                                <th className="px-6 py-4 text-center w-32">Hành động</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-sm">
                            {filteredChannels.map((c) => (
                                <tr key={c.channelId} className="hover:bg-indigo-50/60 transition-colors group">
                                    <td className="px-6 py-4">
                                        <span className="font-bold text-slate-900 bg-slate-100 px-3 py-1.5 rounded-md border border-slate-300">
                                            {c.code}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-bold text-slate-900">{c.name}</td>
                                    <td className="px-6 py-4 text-center font-semibold text-emerald-600">{c.percentDiscount}%</td>
                                    <td className="px-6 py-4 text-center font-semibold text-amber-600">{c.percentCommission}%</td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex justify-center">
                                            {c.status === 1 ? (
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
                                            <button onClick={() => handleEdit(c)} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors border border-transparent hover:border-blue-200" title="Cập nhật">
                                                <Edit size={18} strokeWidth={2.5}/>
                                            </button>
                                            <button onClick={() => handleDelete(c.channelId)} className="p-2 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors border border-transparent hover:border-rose-200" title="Xóa">
                                                <Trash2 size={18} strokeWidth={2.5}/>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredChannels.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                                        <Tv size={48} className="mx-auto mb-3 opacity-30" />
                                        <p className="font-semibold text-base">Không tìm thấy Kênh phát sóng nào.</p>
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
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200">
                        
                        {/* Modal Header */}
                        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                            <div>
                                <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
                                    <div className="bg-indigo-600 text-white p-1.5 rounded-lg shadow-sm">
                                        {formData.channelId ? <Edit size={18}/> : <Plus size={18}/>} 
                                    </div>
                                    {formData.channelId ? 'Cập nhật Kênh Phát Sóng' : 'Thêm mới Kênh Phát Sóng'}
                                </h3>
                                <p className="text-xs font-semibold text-slate-500 mt-1 ml-9">
                                    {formData.code ? `[${formData.code}] ${formData.name}` : 'Đang khởi tạo kênh mới...'}
                                </p>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg transition-colors">
                                <X size={24} strokeWidth={2.5}/>
                            </button>
                        </div>
                        
                        {/* Modal Body - Chia 2 cột */}
                        <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 bg-white">
                            
                            {/* --- CỘT TRÁI: THÔNG TIN CƠ BẢN --- */}
                            <div className="space-y-5">
                                <h4 className="font-bold text-sm text-indigo-700 uppercase tracking-wider mb-2 border-b-2 border-indigo-100 pb-2">1. Thông tin chung</h4>
                                
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-800 mb-1.5">Mã kênh <span className="text-rose-600">*</span></label>
                                        <input type="text" name="code" value={formData.code} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-bold text-slate-900 text-sm shadow-sm uppercase" placeholder="VD: HTV7" />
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
                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Tên gọi (Hiển thị) <span className="text-rose-600">*</span></label>
                                    <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-bold text-slate-900 text-sm shadow-sm" placeholder="VD: Kênh HTV7 Tổng hợp..." />
                                </div>

                                {/* THẺ KHÓA DỮ LIỆU ĐƯỢC THIẾT KẾ LẠI */}
                                <div className="mt-6 pt-5 pb-5 px-5 bg-slate-50 border border-slate-300 rounded-xl relative shadow-sm">
                                    <div className="absolute -top-3 left-4 bg-slate-50 px-2 flex items-center gap-2 text-indigo-700 font-extrabold text-sm">
                                        <Lock size={16} strokeWidth={2.5}/> 
                                        <label htmlFor="lockHint" className="cursor-pointer">Khoá dữ liệu</label>
                                        <div className="relative flex items-center justify-center ml-1">
                                            <input type="checkbox" name="lockHint" id="lockHint" checked={formData.lockHint === 1} onChange={handleCheckboxChange} className="peer appearance-none w-5 h-5 border-2 border-indigo-300 rounded hover:border-indigo-500 checked:bg-indigo-600 checked:border-indigo-600 transition-all cursor-pointer bg-white" />
                                            <CheckCircle2 size={14} strokeWidth={3} className="absolute text-white pointer-events-none opacity-0 peer-checked:opacity-100" />
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 mt-1">
                                        <span className="text-sm font-semibold text-slate-700">Khóa spot trước ngày hiện tại:</span>
                                        <input 
                                            type="number" 
                                            name="numberDate" 
                                            value={formData.numberDate} 
                                            onChange={handleChange} 
                                            disabled={formData.lockHint === 0} 
                                            className="w-20 px-3 py-1.5 bg-white border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-bold text-slate-900 text-center disabled:bg-slate-200 disabled:text-slate-400 disabled:border-slate-200 transition-colors" 
                                        />
                                        <span className="text-sm font-bold text-slate-700">Ngày</span>
                                    </div>
                                </div>
                            </div>

                            {/* --- CỘT PHẢI: THÔNG SỐ TÀI CHÍNH --- */}
                            <div className="space-y-5">
                                <h4 className="font-bold text-sm text-emerald-700 uppercase tracking-wider mb-2 border-b-2 border-emerald-100 pb-2">2. Thông số tài chính</h4>

                                <div className="grid grid-cols-3 gap-4">
                                    <div className="relative">
                                        <label className="block text-sm font-bold text-slate-800 mb-1.5">Chiết khấu</label>
                                        <div className="relative">
                                            <input type="number" step="0.1" name="percentDiscount" value={formData.percentDiscount} onChange={handleChange} className="w-full pl-4 pr-8 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all outline-none font-bold text-emerald-700 text-sm shadow-sm" />
                                            <Percent size={14} className="absolute right-3 top-3 text-emerald-600 opacity-60 font-bold" />
                                        </div>
                                    </div>
                                    <div className="relative">
                                        <label className="block text-sm font-bold text-slate-800 mb-1.5">Hoa hồng</label>
                                        <div className="relative">
                                            <input type="number" step="0.1" name="percentCommission" value={formData.percentCommission} onChange={handleChange} className="w-full pl-4 pr-8 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all outline-none font-bold text-amber-700 text-sm shadow-sm" />
                                            <Percent size={14} className="absolute right-3 top-3 text-amber-600 opacity-60 font-bold" />
                                        </div>
                                    </div>
                                    <div className="relative">
                                        <label className="block text-sm font-bold text-slate-800 mb-1.5">VTUT</label>
                                        <div className="relative">
                                            <input type="number" step="0.1" name="percentVTUT" value={formData.percentVTUT} onChange={handleChange} className="w-full pl-4 pr-8 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all outline-none font-bold text-slate-700 text-sm shadow-sm" />
                                            <Percent size={14} className="absolute right-3 top-3 text-slate-500 opacity-60 font-bold" />
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 pt-4 border-t border-slate-100 space-y-4">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-rose-100 p-1.5 rounded-lg text-rose-600"><Receipt size={18}/></div>
                                        <div className="flex flex-col">
                                            <label className="text-sm font-bold text-slate-800 cursor-pointer flex items-center gap-2">
                                                Báo giá chưa bao gồm VAT
                                                <div className="relative flex items-center justify-center">
                                                    <input type="checkbox" name="isVAT" id="isVAT" checked={formData.isVAT === 1} onChange={handleCheckboxChange} className="peer appearance-none w-5 h-5 border-2 border-slate-300 rounded hover:border-rose-500 checked:bg-rose-500 checked:border-rose-500 transition-all cursor-pointer bg-white" />
                                                    <CheckCircle2 size={14} strokeWidth={3} className="absolute text-white pointer-events-none opacity-0 peer-checked:opacity-100" />
                                                </div>
                                            </label>
                                            <span className="text-xs text-slate-500 font-medium mt-0.5">Tích chọn nếu bảng giá cấu hình chưa có thuế Giá trị gia tăng.</span>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3 pt-2">
                                        <div className="bg-blue-100 p-1.5 rounded-lg text-blue-600 mt-1"><FileSignature size={18}/></div>
                                        <div className="flex flex-col">
                                            <label className="text-sm font-bold text-slate-800 cursor-pointer flex items-center gap-2">
                                                Dùng giá NET tính chiết khấu
                                                <div className="relative flex items-center justify-center">
                                                    <input type="checkbox" name="usePriceNet" id="usePriceNet" checked={formData.usePriceNet === 1} onChange={handleCheckboxChange} className="peer appearance-none w-5 h-5 border-2 border-slate-300 rounded hover:border-blue-500 checked:bg-blue-600 checked:border-blue-600 transition-all cursor-pointer bg-white" />
                                                    <CheckCircle2 size={14} strokeWidth={3} className="absolute text-white pointer-events-none opacity-0 peer-checked:opacity-100" />
                                                </div>
                                            </label>
                                            <span className="text-xs text-slate-500 font-medium mt-1 italic max-w-xs leading-relaxed border-l-2 border-slate-200 pl-2">
                                                Dùng cho các kênh có đặc thù tính % chiết khấu/hoa hồng từ giá NET thay vì giá Gross.
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3 rounded-b-2xl">
                            <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-sm bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold rounded-lg shadow-sm transition-colors">
                                Hủy bỏ
                            </button>
                            <button onClick={handleSave} className="px-6 py-2.5 text-sm bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md transition-colors flex items-center gap-2">
                                {formData.channelId ? <Edit size={16}/> : <Plus size={16}/>}
                                {formData.channelId ? 'Lưu thay đổi' : 'Tạo Kênh'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChannelManagement;