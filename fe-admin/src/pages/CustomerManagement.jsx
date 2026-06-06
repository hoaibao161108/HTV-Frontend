import React, { useState, useEffect } from 'react';
import axios from 'axios';

const CUSTOMER_URL = 'http://localhost:8080/api/customers';
const GROUP_URL = 'http://localhost:8080/api/customer-groups';

const CustomerManagement = () => {
    const [customers, setCustomers] = useState([]);
    const [customerGroups, setCustomerGroups] = useState([]); // State lưu danh sách nhóm KH
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    const [formData, setFormData] = useState({
        customerId: null,
        customerGroupId: '', 
        code: '',
        displayName: '',
        printedName: '',
        tel: '',
        fax: '',
        tax: '',
        accountNo: '',
        accountBank: '',
        status: 1, 
        type: 1, 
        address: '',
        description: '',
        typeCaculator: 0, 
        numberGround: 0,
        percentUpDow: 0
    });

    useEffect(() => {
        fetchCustomers();
        fetchCustomerGroups(); // Gọi hàm tải nhóm khách hàng khi component mount
    }, []);

    const fetchCustomers = async () => {
        try {
            const res = await axios.get(CUSTOMER_URL);
            setCustomers(res.data);
        } catch (error) {
            console.error("Lỗi tải danh sách Khách hàng:", error);
        }
    };

    const fetchCustomerGroups = async () => {
        try {
            const res = await axios.get(GROUP_URL);
            setCustomerGroups(res.data);
        } catch (error) {
            console.error("Lỗi tải danh sách Nhóm khách hàng:", error);
        }
    };

    // Hàm bổ trợ: Tìm tên nhóm khách hàng dựa vào ID để hiển thị ra bảng
    const getCustomerGroupName = (groupId) => {
        if (!groupId) return <span className="text-slate-400 italic">Chưa phân nhóm</span>;
        const group = customerGroups.find(g => g.customerGroupId === parseInt(groupId));
        return group ? `${group.code} - ${group.name}` : `Mã nhóm: ${groupId}`;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleAdd = () => {
        setFormData({
            customerId: null, customerGroupId: '', code: '', displayName: '', printedName: '',
            tel: '', fax: '', tax: '', accountNo: '', accountBank: '', status: 1, type: 1,
            address: '', description: '', typeCaculator: 0, numberGround: 0, percentUpDow: 0
        });
        setIsModalOpen(true);
    };

    const handleEdit = (item) => {
        setFormData({
            ...item,
            customerGroupId: item.customerGroupId ? item.customerGroupId.toString() : '',
            status: item.status !== undefined ? item.status : 1,
            typeCaculator: item.typeCaculator || 0,
            numberGround: item.numberGround || 0,
            percentUpDow: item.percentUpDow || 0
        });
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        if (!formData.code || !formData.displayName) {
            alert("Vui lòng nhập Mã khách hàng và Tên hiển thị!");
            return;
        }
        try {
            const payload = {
                ...formData,
                customerGroupId: formData.customerGroupId ? parseInt(formData.customerGroupId) : null,
                typeCaculator: parseInt(formData.typeCaculator),
                numberGround: parseInt(formData.numberGround),
                percentUpDow: parseFloat(formData.percentUpDow)
            };

            await axios.post(`${CUSTOMER_URL}/save`, payload);
            alert("Lưu dữ liệu thành công!");
            setIsModalOpen(false);
            fetchCustomers();
        } catch (error) {
            console.error("Lỗi khi lưu:", error);
            alert("Lỗi khi lưu! Vui lòng kiểm tra lại (Mã KH không được trùng).");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa Khách hàng này không?")) {
            try {
                await axios.delete(`${CUSTOMER_URL}/${id}`);
                alert("Xóa thành công!");
                fetchCustomers();
            } catch (error) {
                console.error("Lỗi khi xóa:", error);
                alert("Lỗi khi xóa dữ liệu!");
            }
        }
    };

    return (
        <div className="p-6 bg-slate-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-800">Danh mục Khách Hàng</h2>
                <button 
                    onClick={handleAdd}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded shadow"
                >
                    + Thêm mới Khách hàng
                </button>
            </div>

            {/* BẢNG HIỂN THỊ */}
            <div className="bg-white rounded-lg shadow overflow-x-auto border border-slate-200">
                <table className="w-full text-left border-collapse text-sm min-w-[1100px]">
                    <thead>
                        <tr className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                            <th className="p-3">Mã KH</th>
                            <th className="p-3">Tên hiển thị</th>
                            <th className="p-3">Nhóm khách hàng</th> {/* Thêm cột hiển thị nhóm */}
                            <th className="p-3">Điện thoại</th>
                            <th className="p-3">Mã số thuế</th>
                            <th className="p-3">Trạng thái</th>
                            <th className="p-3 text-center">Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {customers.map((c) => (
                            <tr key={c.customerId} className="hover:bg-slate-50">
                                <td className="p-3 font-semibold text-slate-900">{c.code}</td>
                                <td className="p-3">{c.displayName}</td>
                                <td className="p-3 text-indigo-600 font-medium">{getCustomerGroupName(c.customerGroupId)}</td>
                                <td className="p-3">{c.tel}</td>
                                <td className="p-3">{c.tax}</td>
                                <td className="p-3">
                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${c.status === 1 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                        {c.status === 1 ? 'Đang dùng' : 'Ngừng dùng'}
                                    </span>
                                </td>
                                <td className="p-3 text-center">
                                    <button onClick={() => handleEdit(c)} className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded mr-2 text-xs">Sửa</button>
                                    <button onClick={() => handleDelete(c.customerId)} className="bg-rose-500 hover:bg-rose-600 text-white px-3 py-1 rounded text-xs">Xóa</button>
                                </td>
                            </tr>
                        ))}
                        {customers.length === 0 && (
                            <tr><td colSpan="7" className="p-6 text-center text-slate-500">Chưa có dữ liệu.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* POPUP THÊM / SỬA (CHIA 2 CỘT) */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 overflow-y-auto pt-10 pb-10">
                    <div className="bg-white rounded-lg shadow-xl w-[900px] border overflow-hidden">
                        <div className="bg-[#004f9f] text-white p-4">
                            <h3 className="font-bold text-lg">Chi tiết Khách Hàng</h3>
                        </div>
                        
                        <div className="p-6 grid grid-cols-2 gap-8">
                            {/* CỘT TRÁI: Thông tin cơ bản */}
                            <div className="space-y-4">
                                <h4 className="font-semibold text-blue-800 border-b pb-2 mb-4">Thông tin cơ bản</h4>
                                
                                <div className="flex items-center gap-2">
                                    <label className="w-28 text-sm font-medium">Mã KH (*):</label>
                                    <input type="text" name="code" value={formData.code} onChange={handleChange} className="flex-1 border rounded p-1.5 text-sm" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-28 text-sm font-medium">Tên hiển thị (*):</label>
                                    <input type="text" name="displayName" value={formData.displayName} onChange={handleChange} className="flex-1 border rounded p-1.5 text-sm" />
                                </div>

                                {/* THAY THẾ Ô INPUT THÔ SƠ THÀNH THẺ SELECT DROPDOWN */}
                                <div className="flex items-center gap-2">
                                    <label className="w-28 text-sm font-medium">Nhóm KH:</label>
                                    <select 
                                        name="customerGroupId" 
                                        value={formData.customerGroupId} 
                                        onChange={handleChange} 
                                        className="flex-1 border rounded p-1.5 text-sm bg-white focus:outline-blue-500"
                                    >
                                        <option value="">-- Không phân nhóm / Để trống --</option>
                                        {customerGroups.map((group) => (
                                            <option key={group.customerGroupId} value={group.customerGroupId}>
                                                {group.code} - {group.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="flex items-center gap-2">
                                    <label className="w-28 text-sm font-medium">Tên khi in:</label>
                                    <input type="text" name="printedName" value={formData.printedName} onChange={handleChange} className="flex-1 border rounded p-1.5 text-sm" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-28 text-sm font-medium">Điện thoại:</label>
                                    <input type="text" name="tel" value={formData.tel} onChange={handleChange} className="flex-1 border rounded p-1.5 text-sm" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-28 text-sm font-medium">Fax:</label>
                                    <input type="text" name="fax" value={formData.fax} onChange={handleChange} className="flex-1 border rounded p-1.5 text-sm" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-28 text-sm font-medium">Địa chỉ:</label>
                                    <input type="text" name="address" value={formData.address} onChange={handleChange} className="flex-1 border rounded p-1.5 text-sm" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-28 text-sm font-medium">Trạng thái:</label>
                                    <select name="status" value={formData.status} onChange={handleChange} className="flex-1 border rounded p-1.5 text-sm">
                                        <option value={1}>1 - Đang sử dụng</option>
                                        <option value={0}>0 - Ngừng sử dụng</option>
                                    </select>
                                </div>
                            </div>

                            {/* CỘT PHẢI: Tài chính & Cấu hình */}
                            <div className="space-y-4">
                                <h4 className="font-semibold text-blue-800 border-b pb-2 mb-4">Tài chính & Tính toán</h4>

                                <div className="flex items-center gap-2">
                                    <label className="w-32 text-sm font-medium">Mã số thuế:</label>
                                    <input type="text" name="tax" value={formData.tax} onChange={handleChange} className="flex-1 border rounded p-1.5 text-sm" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-32 text-sm font-medium">Số tài khoản:</label>
                                    <input type="text" name="accountNo" value={formData.accountNo} onChange={handleChange} className="flex-1 border rounded p-1.5 text-sm" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-32 text-sm font-medium">Tên ngân hàng:</label>
                                    <input type="text" name="accountBank" value={formData.accountBank} onChange={handleChange} className="flex-1 border rounded p-1.5 text-sm" />
                                </div>
                                
                                <div className="flex items-center gap-2 pt-2">
                                    <label className="w-32 text-sm font-medium">Cách tính GRP:</label>
                                    <select name="typeCaculator" value={formData.typeCaculator} onChange={handleChange} className="flex-1 border rounded p-1.5 text-sm">
                                        <option value={0}>0 - Để nguyên</option>
                                        <option value={1}>1 - Làm tròn lên</option>
                                        <option value={2}>2 - Làm tròn xuống</option>
                                    </select>
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-32 text-sm font-medium">Số thập phân:</label>
                                    <input type="number" name="numberGround" value={formData.numberGround} onChange={handleChange} className="flex-1 border rounded p-1.5 text-sm" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-32 text-sm font-medium">% Cộng thêm:</label>
                                    <input type="number" step="0.1" name="percentUpDow" value={formData.percentUpDow} onChange={handleChange} className="flex-1 border rounded p-1.5 text-sm" />
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="bg-gray-50 p-4 flex justify-end gap-3 border-t">
                            <button onClick={() => setIsModalOpen(false)} className="px-5 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded font-medium text-sm">Đóng lại</button>
                            <button onClick={handleSave} className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium text-sm">Lưu dữ liệu</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CustomerManagement;