import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Factory, Plus, Search, Edit, Trash2, X, Building, MapPin, AlignLeft } from 'lucide-react';

const BASE_URL = 'http://localhost:8080/api/productions';

const ProductionManagement = () => {
    // === LOGIC GIỮ NGUYÊN 100% ===
    const [productions, setProductions] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Thêm state để làm tính năng Tìm kiếm
    const [searchTerm, setSearchTerm] = useState('');

    const [formData, setFormData] = useState({
        productionId: null,
        productionCode: '',
        productionName: '',
        productionAddress: '',
        productionDescription: ''
    });

    useEffect(() => {
        fetchProductions();
    }, []);

    const fetchProductions = async () => {
        try {
            const res = await axios.get(BASE_URL);
            setProductions(res.data);
        } catch (error) {
            console.error("Lỗi tải danh sách Nhà sản xuất:", error);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleAdd = () => {
        setFormData({
            productionId: null,
            productionCode: '',
            productionName: '',
            productionAddress: '',
            productionDescription: ''
        });
        setIsModalOpen(true);
    };

    const handleEdit = (item) => {
        // BÍ KÍP: Dùng ...item để copy toàn bộ dữ liệu ẩn (Ngày tạo, người cập nhật...)
        setFormData({
            ...item,
            productionId: item.productionId,
            productionCode: item.productionCode || '',
            productionName: item.productionName || '',
            productionAddress: item.productionAddress || '',
            productionDescription: item.productionDescription || ''
        });
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        if (!formData.productionCode || !formData.productionName) {
            alert("Vui lòng nhập Mã và Tên nhà sản xuất!");
            return;
        }
        try {
            await axios.post(`${BASE_URL}/save`, formData);
            alert("Lưu dữ liệu thành công!");
            setIsModalOpen(false);
            fetchProductions();
        } catch (error) {
            console.error("Lỗi khi lưu:", error);
            alert("Không thể lưu! Có thể Mã nhà sản xuất đã bị trùng.");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa Nhà sản xuất này không?")) {
            try {
                await axios.delete(`${BASE_URL}/${id}`);
                alert("Xóa thành công!");
                fetchProductions();
            } catch (error) {
                console.error("Lỗi khi xóa:", error);
                alert("Lỗi khi xóa dữ liệu!");
            }
        }
    };

    // Thuật toán lọc tìm kiếm
    const filteredProductions = productions.filter(p => 
        (p.productionCode && p.productionCode.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (p.productionName && p.productionName.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // === GIAO DIỆN CHUẨN PREMIUM ===
    return (
        <div className="p-6 bg-slate-50 min-h-screen font-sans">
            {/* --- HEADER KHU VỰC --- */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-md">
                        <Factory size={24} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Danh mục Nhà Sản Xuất</h2>
                        <p className="text-sm text-slate-600 font-medium mt-0.5">Quản lý đối tác sản xuất nội dung, chương trình</p>
                    </div>
                </div>
                <button 
                    onClick={handleAdd}
                    className="bg-indigo-600 hover:bg-indigo-700 transition-all duration-200 text-white px-5 py-2.5 rounded-xl shadow-md font-bold flex items-center gap-2 max-w-max"
                >
                    <Plus size={20} strokeWidth={2.5} /> Thêm mới NSX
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
                        placeholder="Tìm kiếm theo mã, tên nhà sản xuất..." 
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
                                <th className="px-6 py-4">Mã NSX</th>
                                <th className="px-6 py-4">Tên nhà sản xuất</th>
                                <th className="px-6 py-4">Địa chỉ</th>
                                <th className="px-6 py-4">Mô tả</th>
                                <th className="px-6 py-4">Cập nhật lần cuối</th>
                                <th className="px-6 py-4 text-center w-32">Hành động</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-sm">
                            {filteredProductions.map((item) => (
                                <tr key={item.productionId} className="hover:bg-indigo-50/60 transition-colors group">
                                    <td className="px-6 py-4">
                                        <span className="font-bold text-slate-900 bg-slate-100 px-3 py-1.5 rounded-md border border-slate-300">
                                            {item.productionCode}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-bold text-slate-900">{item.productionName}</td>
                                    <td className="px-6 py-4 text-slate-600 max-w-[200px] truncate" title={item.productionAddress}>
                                        {item.productionAddress || <span className="text-slate-400 italic">Không có địa chỉ</span>}
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 max-w-[200px] truncate" title={item.productionDescription}>
                                        {item.productionDescription || <span className="text-slate-400 italic">...</span>}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col">
                                            <span className="font-semibold text-blue-600">{item.userUpdated || '-'}</span>
                                            <span className="text-xs font-medium text-slate-500">
                                                {item.dateUpdated ? item.dateUpdated.substring(0, 16).replace('T', ' ') : 'Chưa cập nhật'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex items-center justify-center gap-2 opacity-90 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => handleEdit(item)} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors border border-transparent hover:border-blue-200" title="Cập nhật">
                                                <Edit size={18} strokeWidth={2.5}/>
                                            </button>
                                            <button onClick={() => handleDelete(item.productionId)} className="p-2 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors border border-transparent hover:border-rose-200" title="Xóa">
                                                <Trash2 size={18} strokeWidth={2.5}/>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredProductions.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                                        <Building size={48} className="mx-auto mb-3 opacity-30" />
                                        <p className="font-semibold text-base">Không tìm thấy Nhà sản xuất nào.</p>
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
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200">
                        
                        {/* Modal Header */}
                        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
                                <div className="bg-indigo-600 text-white p-1.5 rounded-lg shadow-sm">
                                    {formData.productionId ? <Edit size={18}/> : <Plus size={18}/>} 
                                </div>
                                {formData.productionId ? 'Cập nhật Nhà Sản Xuất' : 'Thêm mới Nhà Sản Xuất'}
                            </h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg transition-colors">
                                <X size={24} strokeWidth={2.5}/>
                            </button>
                        </div>
                        
                        {/* Modal Body */}
                        <div className="p-6 space-y-5 bg-white">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="md:col-span-1">
                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Mã NSX <span className="text-rose-600">*</span></label>
                                    <input type="text" name="productionCode" value={formData.productionCode} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-bold text-slate-900 text-sm shadow-sm uppercase" placeholder="VD: HTV" />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Tên nhà sản xuất <span className="text-rose-600">*</span></label>
                                    <input type="text" name="productionName" value={formData.productionName} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-bold text-slate-900 text-sm shadow-sm" placeholder="Nhập tên công ty/đơn vị..." />
                                </div>
                            </div>

                            <div>
                                <label className="flex items-center gap-1.5 text-sm font-bold text-slate-800 mb-1.5">
                                    <MapPin size={16} className="text-slate-500"/> Địa chỉ liên hệ
                                </label>
                                <input type="text" name="productionAddress" value={formData.productionAddress} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-medium text-slate-700 text-sm shadow-sm" placeholder="Số nhà, Đường, Quận, Thành phố..." />
                            </div>

                            <div>
                                <label className="flex items-center gap-1.5 text-sm font-bold text-slate-800 mb-1.5">
    <AlignLeft size={16} className="text-slate-500"/> Mô tả / Ghi chú
</label>
                                <textarea name="productionDescription" value={formData.productionDescription} onChange={handleChange} rows="4" className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-medium text-slate-700 text-sm shadow-sm resize-none" placeholder="Nhập ghi chú chi tiết về nhà sản xuất (nếu có)..."></textarea>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3 rounded-b-2xl">
                            <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-sm bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold rounded-lg shadow-sm transition-colors">
                                Hủy bỏ
                            </button>
                            <button onClick={handleSave} className="px-6 py-2.5 text-sm bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md transition-colors flex items-center gap-2">
                                {formData.productionId ? <Edit size={16}/> : <Plus size={16}/>}
                                {formData.productionId ? 'Lưu thay đổi' : 'Lưu Nhà Sản Xuất'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductionManagement;