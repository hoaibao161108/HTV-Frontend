import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api/ad-types';

const AdTypeManagement = () => {
    const [adTypes, setAdTypes] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    const [formData, setFormData] = useState({
        adTypeId: null,
        code: '',
        name: '',
        description: ''
    });

    useEffect(() => {
        fetchAdTypes();
    }, []);

    const fetchAdTypes = async () => {
        try {
            const res = await axios.get(BASE_URL);
            setAdTypes(res.data);
        } catch (error) {
            console.error("Lỗi tải danh sách Loại băng hình:", error);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleAdd = () => {
        setFormData({ adTypeId: null, code: '', name: '', description: '' });
        setIsModalOpen(true);
    };

    const handleEdit = (item) => {
        setFormData({
            adTypeId: item.adTypeId,
            code: item.code || '',
            name: item.name || '',
            description: item.description || ''
        });
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        if (!formData.code || !formData.name) {
            alert("Vui lòng nhập Mã và Tên loại băng hình!");
            return;
        }
        try {
            await axios.post(`${BASE_URL}/save`, formData);
            alert("Lưu dữ liệu thành công!");
            setIsModalOpen(false);
            fetchAdTypes();
        } catch (error) {
            console.error("Lỗi khi lưu:", error);
            alert("Lỗi khi lưu! Có thể Mã đã bị trùng.");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa Loại băng hình này không?")) {
            try {
                await axios.delete(`${BASE_URL}/${id}`);
                alert("Xóa thành công!");
                fetchAdTypes();
            } catch (error) {
                console.error("Lỗi khi xóa:", error);
            }
        }
    };

    return (
        <div className="p-6 bg-slate-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-800">Danh mục Loại Băng Hình</h2>
                <button onClick={handleAdd} className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2 px-4 rounded shadow">
                    + Thêm mới Loại băng hình
                </button>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden border border-slate-200">
                <table className="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr className="bg-slate-100 text-slate-700 font-semibold border-b">
                            <th className="p-3.5">Mã</th>
                            <th className="p-3.5">Tên loại băng hình</th>
                            <th className="p-3.5">Mô tả</th>
                            <th className="p-3.5">Cập nhật bởi</th>
                            <th className="p-3.5">Ngày cập nhật</th>
                            <th className="p-3.5 text-center">Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {adTypes.map((item) => (
                            <tr key={item.adTypeId} className="hover:bg-slate-50">
                                <td className="p-3.5 font-semibold text-slate-900">{item.code}</td>
                                <td className="p-3.5">{item.name}</td>
                                <td className="p-3.5">{item.description}</td>
                                <td className="p-3.5 text-blue-600 font-medium">Admin ({item.userUpdated})</td>
                                <td className="p-3.5 text-slate-500 font-medium">
                                    {item.dateUpdated ? item.dateUpdated.substring(0, 16).replace('T', ' ') : ''}
                                </td>
                                <td className="p-3.5 text-center">
                                    <button onClick={() => handleEdit(item)} className="bg-blue-500 text-white text-xs px-3 py-1 rounded mr-2">Sửa</button>
                                    <button onClick={() => handleDelete(item.adTypeId)} className="bg-rose-500 text-white text-xs px-3 py-1 rounded">Xóa</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-[450px] overflow-hidden">
                        <div className="bg-[#004f9f] text-white p-4"><h3 className="font-bold">Chi tiết Loại băng hình</h3></div>
                        <div className="p-5 space-y-4">
                            <div><label className="block text-sm font-semibold mb-1">Mã (*):</label>
                                <input type="text" name="code" value={formData.code} onChange={handleChange} className="w-full border rounded p-2 text-sm focus:outline-blue-500" />
                            </div>
                            <div><label className="block text-sm font-semibold mb-1">Tên (*):</label>
                                <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full border rounded p-2 text-sm focus:outline-blue-500" />
                            </div>
                            <div><label className="block text-sm font-semibold mb-1">Mô tả:</label>
                                <textarea name="description" value={formData.description} onChange={handleChange} className="w-full border rounded p-2 text-sm focus:outline-blue-500" rows="3"></textarea>
                            </div>
                        </div>
                        <div className="bg-slate-50 p-4 flex justify-end gap-3 border-t">
                            <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-slate-200 text-sm rounded">Đóng</button>
                            <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white text-sm rounded">Lưu dữ liệu</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdTypeManagement;