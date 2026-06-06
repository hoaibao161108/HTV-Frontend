import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api/product-groups';

const ProductGroupManagement = () => {
    const [productGroups, setProductGroups] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    const [formData, setFormData] = useState({
        catId: null, // Đổi thành catId cho khớp DB
        code: '',
        name: '',
        description: '',
        status: 1 // Thêm trường Status
    });

    useEffect(() => {
        fetchProductGroups();
    }, []);

    const fetchProductGroups = async () => {
        try {
            const res = await axios.get(BASE_URL);
            setProductGroups(res.data);
        } catch (error) {
            console.error("Lỗi tải danh sách Nhóm sản phẩm:", error);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleAdd = () => {
        setFormData({
            catId: null,
            code: '',
            name: '',
            description: '',
            status: 1
        });
        setIsModalOpen(true);
    };

    const handleEdit = (item) => {
        setFormData({
            catId: item.catId,
            code: item.code || '',
            name: item.name || '',
            description: item.description || '',
            status: item.status !== undefined ? item.status : 1
        });
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        if (!formData.code || !formData.name) {
            alert("Vui lòng nhập Mã nhóm và Tên nhóm!");
            return;
        }
        try {
            await axios.post(`${BASE_URL}/save`, formData);
            alert("Lưu dữ liệu thành công!");
            setIsModalOpen(false);
            fetchProductGroups();
        } catch (error) {
            console.error("Lỗi khi lưu:", error);
            alert("Không thể lưu, có thể Mã nhóm đã bị trùng!");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa Nhóm sản phẩm này không?")) {
            try {
                await axios.delete(`${BASE_URL}/${id}`);
                alert("Xóa thành công!");
                fetchProductGroups();
            } catch (error) {
                console.error("Lỗi khi xóa:", error);
                alert("Lỗi khi xóa dữ liệu!");
            }
        }
    };

    return (
        <div className="p-6 bg-slate-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-800">Danh mục Nhóm Sản Phẩm</h2>
                <button 
                    onClick={handleAdd}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded shadow transition-colors text-sm"
                >
                    + Thêm mới Nhóm SP
                </button>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden border border-slate-200">
                <table className="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                            <th className="p-3.5">Mã nhóm</th>
                            <th className="p-3.5">Tên nhóm</th>
                            <th className="p-3.5">Mô tả</th>
                            <th className="p-3.5">Trạng thái</th>
                            <th className="p-3.5">Người tạo</th>
                            <th className="p-3.5 text-center">Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-slate-600">
                        {productGroups.map((item) => (
                            <tr key={item.catId} className="hover:bg-slate-50 transition-colors">
                                <td className="p-3.5 font-semibold text-slate-900">{item.code}</td>
                                <td className="p-3.5">{item.name}</td>
                                <td className="p-3.5 max-w-xs truncate">{item.description}</td>
                                <td className="p-3.5">
                                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${item.status === 1 ? 'bg-green-100 text-green-700' : 'bg-rose-100 text-rose-700'}`}>
                                        {item.status === 1 ? 'Đang dùng' : 'Ngừng dùng'}
                                    </span>
                                </td>
                                <td className="p-3.5 text-xs font-semibold text-blue-600">
                                    {item.creatorId === 1 ? 'Admin (1)' : item.creatorId}
                                </td>
                                <td className="p-3.5 text-center whitespace-nowrap">
                                    <button onClick={() => handleEdit(item)} className="bg-blue-500 hover:bg-blue-600 text-white text-xs px-3 py-1.5 rounded font-medium mr-2 transition-colors">
                                        Sửa
                                    </button>
                                    <button onClick={() => handleDelete(item.catId)} className="bg-rose-500 hover:bg-rose-600 text-white text-xs px-3 py-1.5 rounded font-medium transition-colors">
                                        Xóa
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {productGroups.length === 0 && (
                            <tr><td colSpan="6" className="p-8 text-center text-slate-400 italic">Chưa có nhóm sản phẩm nào.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* MODAL POPUP */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-[500px] overflow-hidden border border-slate-200">
                        <div className="bg-[#004f9f] text-white p-4">
                            <h3 className="font-bold text-lg">Chi tiết Nhóm Sản Phẩm</h3>
                        </div>
                        
                        <div className="p-5 space-y-4">
                            <div className="flex items-center gap-3">
                                <label className="w-24 text-sm font-semibold text-slate-700">Mã nhóm (*):</label>
                                <input type="text" name="code" value={formData.code} onChange={handleChange} className="flex-1 border border-slate-300 rounded p-2 text-sm focus:outline-blue-500" placeholder="VD: SP01" />
                            </div>

                            <div className="flex items-center gap-3">
                                <label className="w-24 text-sm font-semibold text-slate-700">Tên nhóm (*):</label>
                                <input type="text" name="name" value={formData.name} onChange={handleChange} className="flex-1 border border-slate-300 rounded p-2 text-sm focus:outline-blue-500" placeholder="Nhập tên nhóm..." />
                            </div>

                            <div className="flex items-start gap-3">
                                <label className="w-24 text-sm font-semibold text-slate-700 mt-2">Mô tả:</label>
                                <textarea name="description" value={formData.description} onChange={handleChange} rows="3" className="flex-1 border border-slate-300 rounded p-2 text-sm focus:outline-blue-500" placeholder="Ghi chú thêm..."></textarea>
                            </div>

                            <div className="flex items-center gap-3">
                                <label className="w-24 text-sm font-semibold text-slate-700">Trạng thái:</label>
                                <select name="status" value={formData.status} onChange={handleChange} className="flex-1 border border-slate-300 rounded p-2 text-sm focus:outline-blue-500">
                                    <option value={1}>1 - Đang sử dụng</option>
                                    <option value={0}>0 - Ngừng sử dụng</option>
                                </select>
                            </div>
                        </div>

                        <div className="bg-slate-50 p-4 flex justify-end gap-3 border-t border-slate-200">
                            <button onClick={() => setIsModalOpen(false)} className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-sm font-medium rounded transition-colors">
                                Đóng lại
                            </button>
                            <button onClick={handleSave} className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded shadow transition-colors">
                                Lưu dữ liệu
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductGroupManagement;