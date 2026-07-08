import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Building2, Plus, Search, Edit, Trash2, X, CheckCircle2, XCircle, FileText, BadgePercent, Landmark } from 'lucide-react';

const CUSTOMER_URL = 'http://localhost:8080/api/customers';
const GROUP_URL = 'http://localhost:8080/api/customer-groups';

const CustomerManagement = () => {
    // === LOGIC GIỮ NGUYÊN 100% ===
    const [customers, setCustomers] = useState([]);
    const [customerGroups, setCustomerGroups] = useState([]); 
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // State dùng cho thanh Tìm kiếm
    const [searchTerm, setSearchTerm] = useState('');
    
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
        fetchCustomerGroups(); 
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

    // Lọc tìm kiếm
    const filteredCustomers = customers.filter(c => 
        (c.code && c.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (c.displayName && c.displayName.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // === GIAO DIỆN CHUẨN PREMIUM ===
    return (
        <div className="p-6 bg-slate-50 min-h-screen font-sans">
            {/* --- HEADER KHU VỰC --- */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-md">
                        <Building2 size={24} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Hồ Sơ Khách Hàng</h2>
                        <p className="text-sm text-slate-600 font-medium mt-0.5">Quản lý danh sách đối tác và thông tin thanh toán</p>
                    </div>
                </div>
                <button 
                    onClick={handleAdd}
                    className="bg-indigo-600 hover:bg-indigo-700 transition-all duration-200 text-white px-5 py-2.5 rounded-xl shadow-md font-bold flex items-center gap-2 max-w-max"
                >
                    <Plus size={20} strokeWidth={2.5} /> Thêm Khách Hàng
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
                        placeholder="Tìm kiếm theo mã KH, tên hiển thị..." 
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-medium text-sm shadow-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* --- BẢNG HIỂN THỊ DANH SÁCH --- */}
            <div className="bg-white rounded-b-xl shadow-md border border-slate-300 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap min-w-[1100px]">
                        <thead className="bg-slate-100 border-b border-slate-300 text-slate-800 text-xs uppercase tracking-wider font-extrabold">
                            <tr>
                                <th className="px-6 py-4">Mã KH</th>
                                <th className="px-6 py-4">Tên hiển thị</th>
                                <th className="px-6 py-4">Nhóm khách hàng</th>
                                <th className="px-6 py-4">Điện thoại</th>
                                <th className="px-6 py-4">Mã số thuế</th>
                                <th className="px-6 py-4 text-center">Trạng thái</th>
                                <th className="px-6 py-4 text-center w-32">Hành động</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-sm">
                            {filteredCustomers.map((c) => (
                                <tr key={c.customerId} className="hover:bg-indigo-50/60 transition-colors group">
                                    <td className="px-6 py-4">
                                        <span className="font-bold text-slate-900 bg-slate-100 px-3 py-1.5 rounded-md border border-slate-300">
                                            {c.code}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-bold text-slate-900">{c.displayName}</td>
                                    <td className="px-6 py-4 text-indigo-700 font-semibold">{getCustomerGroupName(c.customerGroupId)}</td>
                                    <td className="px-6 py-4 text-slate-700 font-medium">{c.tel || '-'}</td>
                                    <td className="px-6 py-4 text-slate-700 font-medium">{c.tax || '-'}</td>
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
                                            <button onClick={() => handleDelete(c.customerId)} className="p-2 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors border border-transparent hover:border-rose-200" title="Xóa">
                                                <Trash2 size={18} strokeWidth={2.5}/>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredCustomers.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="px-6 py-12 text-center text-slate-500">
                                        <Building2 size={48} className="mx-auto mb-3 opacity-30" />
                                        <p className="font-semibold text-base">Không tìm thấy Hồ sơ Khách hàng nào.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* --- MODAL POPUP THÊM/SỬA --- */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200 my-auto">
                        
                        {/* Modal Header */}
                        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                            <div>
                                <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
                                    <div className="bg-indigo-600 text-white p-1.5 rounded-lg shadow-sm">
                                        {formData.customerId ? <Edit size={18}/> : <Plus size={18}/>} 
                                    </div>
                                    {formData.customerId ? 'Cập nhật Hồ Sơ Khách Hàng' : 'Tạo Hồ Sơ Khách Hàng'}
                                </h3>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg transition-colors">
                                <X size={24} strokeWidth={2.5}/>
                            </button>
                        </div>
                        
                        {/* Modal Body - Chia 2 cột */}
                        <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-10 bg-white max-h-[75vh] overflow-y-auto">
                            
                            {/* --- CỘT TRÁI: THÔNG TIN CƠ BẢN --- */}
                            <div className="space-y-5">
                                <h4 className="font-bold text-sm text-indigo-700 uppercase tracking-wider mb-2 border-b-2 border-indigo-100 pb-2 flex items-center gap-2">
                                    <FileText size={16}/> 1. Thông tin chung
                                </h4>
                                
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-800 mb-1.5">Mã KH <span className="text-rose-600">*</span></label>
                                        <input type="text" name="code" value={formData.code} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-bold text-slate-900 text-sm shadow-sm uppercase" placeholder="VD: KH001" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-800 mb-1.5">Trạng thái</label>
                                        <select name="status" value={formData.status} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-bold text-slate-900 text-sm shadow-sm">
                                            <option value={1}>Đang hoạt động</option>
                                            <option value={0}>Ngừng hoạt động</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Tên hiển thị <span className="text-rose-600">*</span></label>
                                    <input type="text" name="displayName" value={formData.displayName} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-bold text-slate-900 text-sm shadow-sm" placeholder="Nhập tên hiển thị..." />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Nhóm Khách Hàng</label>
                                    <select name="customerGroupId" value={formData.customerGroupId} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-medium text-slate-900 text-sm shadow-sm">
                                        <option value="">-- Không phân nhóm / Để trống --</option>
                                        {customerGroups.map((group) => (
                                            <option key={group.customerGroupId} value={group.customerGroupId}>
                                                {group.code} - {group.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Tên khi in (Report)</label>
                                    <input type="text" name="printedName" value={formData.printedName} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-medium text-slate-700 text-sm shadow-sm" placeholder="Sử dụng khi in chứng từ..." />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-800 mb-1.5">Điện thoại</label>
                                        <input type="text" name="tel" value={formData.tel} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-medium text-slate-700 text-sm shadow-sm" placeholder="09xxxx..." />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-800 mb-1.5">Fax</label>
                                        <input type="text" name="fax" value={formData.fax} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-medium text-slate-700 text-sm shadow-sm" placeholder="Số Fax..." />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Địa chỉ</label>
                                    <input type="text" name="address" value={formData.address} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-medium text-slate-700 text-sm shadow-sm" placeholder="Địa chỉ chi tiết..." />
                                </div>
                            </div>

                            {/* --- CỘT PHẢI: TÀI CHÍNH --- */}
                            <div className="space-y-5">
                                <h4 className="font-bold text-sm text-emerald-700 uppercase tracking-wider mb-2 border-b-2 border-emerald-100 pb-2 flex items-center gap-2">
                                    <Landmark size={16}/> 2. Tài chính & Ngân hàng
                                </h4>

                                <div>
                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Mã số thuế</label>
                                    <input type="text" name="tax" value={formData.tax} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all outline-none font-bold text-slate-900 text-sm shadow-sm" placeholder="Nhập MST..." />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-800 mb-1.5">Tên ngân hàng</label>
                                        <input type="text" name="accountBank" value={formData.accountBank} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all outline-none font-medium text-slate-700 text-sm shadow-sm" placeholder="VD: Vietcombank..." />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-800 mb-1.5">Số tài khoản</label>
                                        <input type="text" name="accountNo" value={formData.accountNo} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all outline-none font-bold text-emerald-700 text-sm shadow-sm" placeholder="Số TK..." />
                                    </div>
                                </div>

                                <h4 className="font-bold text-sm text-amber-700 uppercase tracking-wider mt-8 mb-2 border-b-2 border-amber-100 pb-2 flex items-center gap-2">
                                    <BadgePercent size={16}/> 3. Cấu hình tính GRP
                                </h4>

                                <div>
                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Phương thức tính GRP</label>
                                    <select name="typeCaculator" value={formData.typeCaculator} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all outline-none font-bold text-slate-900 text-sm shadow-sm">
                                        <option value={0}>0 - Giữ nguyên (Không làm tròn)</option>
                                        <option value={1}>1 - Luôn làm tròn lên</option>
                                        <option value={2}>2 - Luôn làm tròn xuống</option>
                                    </select>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-800 mb-1.5">Số thập phân (Làm tròn)</label>
                                        <input type="number" name="numberGround" value={formData.numberGround} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all outline-none font-medium text-slate-700 text-sm shadow-sm text-center" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-800 mb-1.5">% Cộng thêm</label>
                                        <input type="number" step="0.1" name="percentUpDow" value={formData.percentUpDow} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all outline-none font-bold text-amber-700 text-sm shadow-sm text-right" />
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
                                {formData.customerId ? <Edit size={16}/> : <Plus size={16}/>}
                                {formData.customerId ? 'Lưu thay đổi' : 'Tạo Khách Hàng'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CustomerManagement;