import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api/customer-groups';

const CustomerGroupManagement = () => {
    const [customerGroups, setCustomerGroups] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    const [formData, setFormData] = useState({
        customerGroupId: null,
        code: '',
        name: '',
        description: ''
    });

    useEffect(() => {
        fetchCustomerGroups();
    }, []);

    const fetchCustomerGroups = async () => {
        try {
            const res = await axios.get(BASE_URL);
            setCustomerGroups(res.data);
        } catch (error) {
            console.error("Lỗi tải danh sách Nhóm khách hàng:", error);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleAdd = () => {
        setFormData({
            customerGroupId: null,
            code: '',
            name: '',
            description: ''
        });
        setIsModalOpen(true);
    };

    const handleEdit = (item) => {
        setFormData({
            customerGroupId: item.customerGroupId,
            code: item.code || '',
            name: item.name || '',
            description: item.description || ''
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
            fetchCustomerGroups();
        } catch (error) {
            console.error("Lỗi khi lưu:", error);
            alert("Không thể lưu, có thể Mã nhóm đã bị trùng!");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa Nhóm khách hàng này không?")) {
            try {
                await axios.delete(`${BASE_URL}/${id}`);
                alert("Xóa thành công!");
                fetchCustomerGroups();
            } catch (error) {
                console.error("Lỗi khi xóa:", error);
                alert("Lỗi khi xóa dữ liệu!");
            }
        }
    };

    return (
        <div className="p-6 bg-slate-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-800">Danh mục Nhóm Khách Hàng</h2>
                <button 
                    onClick={handleAdd}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded shadow transition-colors text-sm"
                >
                    + Thêm mới Nhóm KH
                </button>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden border border-slate-200">
                <table className="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                            <th className="p-3.5">Mã nhóm</th>
                            <th className="p-3.5">Tên nhóm</th>
                            <th className="p-3.5">Mô tả</th>
                            <th className="p-3.5">Người tạo</th>
                            <th className="p-3.5">Ngày tạo</th>
                            <th className="p-3.5">Người cập nhật</th>
                            <th className="p-3.5">Ngày cập nhật</th>
                            <th className="p-3.5 text-center">Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-slate-600">
                        {customerGroups.map((item) => (
                            <tr key={item.customerGroupId} className="hover:bg-slate-50 transition-colors">
                                <td className="p-3.5 font-semibold text-slate-900">{item.code}</td>
                                <td className="p-3.5">{item.name}</td>
                                <td className="p-3.5 max-w-xs truncate">{item.description}</td>
                                
                                <td className="p-3.5 text-xs font-semibold text-blue-600">{item.userCreated}</td>
                                <td className="p-3.5 text-xs text-slate-500 font-medium">
                                    {item.dateCreated ? item.dateCreated.substring(0, 16).replace('T', ' ') : ''}
                                </td>
                                
                                <td className="p-3.5 text-xs font-semibold text-amber-600">{item.userUpdated}</td>
                                <td className="p-3.5 text-xs text-slate-500 font-medium">
                                    {item.dateUpdated ? item.dateUpdated.substring(0, 16).replace('T', ' ') : ''}
                                </td>

                                <td className="p-3.5 text-center whitespace-nowrap">
                                    <button onClick={() => handleEdit(item)} className="bg-blue-500 hover:bg-blue-600 text-white text-xs px-3 py-1.5 rounded font-medium mr-2 transition-colors">
                                        Sửa
                                    </button>
                                    <button onClick={() => handleDelete(item.customerGroupId)} className="bg-rose-500 hover:bg-rose-600 text-white text-xs px-3 py-1.5 rounded font-medium transition-colors">
                                        Xóa
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {customerGroups.length === 0 && (
                            <tr><td colSpan="8" className="p-8 text-center text-slate-400 italic">Chưa có nhóm khách hàng nào.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* MODAL POPUP THÊM/SỬA */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-[500px] overflow-hidden border border-slate-200">
                        <div className="bg-[#004f9f] text-white p-4">
                            <h3 className="font-bold text-lg">Chi tiết Nhóm Khách Hàng</h3>
                        </div>
                        
                        <div className="p-5 space-y-4">
                            <div className="flex items-center gap-3">
                                <label className="w-24 text-sm font-semibold text-slate-700">Mã nhóm:</label>
                                <input type="text" name="code" value={formData.code} onChange={handleChange} className="flex-1 border border-slate-300 rounded p-2 text-sm focus:outline-blue-500" placeholder="VD: VIP01" />
                            </div>

                            <div className="flex items-center gap-3">
                                <label className="w-24 text-sm font-semibold text-slate-700">Tên nhóm:</label>
                                <input type="text" name="name" value={formData.name} onChange={handleChange} className="flex-1 border border-slate-300 rounded p-2 text-sm focus:outline-blue-500" placeholder="VD: Khách hàng VIP..." />
                            </div>

                            <div className="flex items-start gap-3">
                                <label className="w-24 text-sm font-semibold text-slate-700 mt-2">Mô tả:</label>
                                <textarea name="description" value={formData.description} onChange={handleChange} rows="4" className="flex-1 border border-slate-300 rounded p-2 text-sm focus:outline-blue-500" placeholder="Ghi chú thêm..."></textarea>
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

export default CustomerGroupManagement;