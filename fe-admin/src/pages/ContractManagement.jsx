import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FileText, BookOpen, CreditCard, Edit, Trash2, X, Plus, Search, Layers } from 'lucide-react';

const API_CONTRACT = 'http://localhost:8080/api/contracts';
const API_SECTION = 'http://localhost:8080/api/contract-sections';
const API_PAYMENT = 'http://localhost:8080/api/payment-terms';

const ContractManagement = () => {
    // ==== STATE: TAB 1 (HỢP ĐỒNG CHÍNH) ====
    const [contracts, setContracts] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('contract');
    
    // Danh mục dữ liệu bổ trợ
    const [customers, setCustomers] = useState([]);
    const [blocks, setBlocks] = useState([]);
    const [priorities, setPriorities] = useState([]);
    
    const [formData, setFormData] = useState({
        contractId: null, customerId: '', cTypeId: '', code: '', signDate: '', startDate: '', endDate: '',
        signSource: 0, status: 0, content: '', description: '', manageEmployee: '', blockId: '', countCt: 0
    });

    // ==== STATE: TAB 2 (ĐIỀU KHOẢN HỢP ĐỒNG) ====
    const [sections, setSections] = useState([]);
    const [isSectionFormOpen, setIsSectionFormOpen] = useState(false);
    const [sectionFormData, setSectionFormData] = useState({
        sectionId: null, cTypeId: '', code: '', name: '', startDate: '', endDate: '', value: 0, excludeValue: 0,
        currency: 0, discount: 0, bookPolicy: 0, incomePolicy: 0, invoicePolicy: 0, priorityPolicy: 0,
        invoiceDay: 0, paymentDay: 0, maxPriorityValue: 0, maxPrioritySpot: 0, maxBookValue: 0, maxBookSpot: 0,
        status: 0, description: '', booked: 0, priorityId: '', discountAfterNet: 0, isCpp: 0, amuontCT: 0, valuesCommitment: 0
    });

    // ==== STATE: TAB 3 (CÁC LẦN THANH TOÁN) ====
    const [payments, setPayments] = useState([]);
    const [isPaymentFormOpen, setIsPaymentFormOpen] = useState(false);
    const [paymentFormData, setPaymentFormData] = useState({
        termId: null, sectionId: '', paymentDate: '', amount: 0, currency: 0
    });

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        try { setContracts((await axios.get(API_CONTRACT)).data); } catch(e) {}
        try { setCustomers((await axios.get('http://localhost:8080/api/customers')).data); } catch(e){}
        try { setBlocks((await axios.get('http://localhost:8080/api/blocks')).data); } catch(e){}
        try { setPriorities((await axios.get('http://localhost:8080/api/priority-policies')).data); } catch(e){}
    };

    const fetchRelatedData = async (contractId) => {
        try { setSections((await axios.get(`${API_SECTION}`)).data.filter(s => s.contractId === contractId)); } catch(e){ setSections([]); }
        try { setPayments((await axios.get(`${API_PAYMENT}`)).data.filter(p => p.contractId === contractId)); } catch(e){ setPayments([]); }
    };

    // ================= HANDLERS: HỢP ĐỒNG (TAB 1) =================
    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    
    const handleAdd = () => {
        setFormData({ contractId: null, customerId: '', cTypeId: '', code: '', signDate: '', startDate: '', endDate: '', signSource: 0, status: 0, content: '', description: '', manageEmployee: '', blockId: '', countCt: 0 });
        setActiveTab('contract'); setIsModalOpen(true); setIsSectionFormOpen(false); setIsPaymentFormOpen(false);
    };

    const handleEdit = (item) => {
        setFormData({ 
            ...item, 
            cTypeId: item.cTypeId || '',
            signDate: item.signDate?.substring(0,10) || '', 
            startDate: item.startDate?.substring(0,10) || '', 
            endDate: item.endDate?.substring(0,10) || '' 
        });
        fetchRelatedData(item.contractId || item.id);
        setActiveTab('contract'); setIsModalOpen(true); setIsSectionFormOpen(false); setIsPaymentFormOpen(false);
    };

    const handleSave = async () => {
        if (!formData.code || !formData.customerId || !formData.cTypeId) {
            return alert("Vui lòng nhập Mã hợp đồng, chọn Loại hợp đồng và chọn Khách hàng!");
        }
        try {
            const payload = {
                ...formData, 
                customerId: parseInt(formData.customerId),
                cTypeId: parseInt(formData.cTypeId), 
                signSource: parseInt(formData.signSource), 
                status: parseInt(formData.status), 
                countCt: parseInt(formData.countCt) || 0,
                blockId: formData.blockId ? parseInt(formData.blockId) : null,
                manageEmployee: formData.manageEmployee ? parseInt(formData.manageEmployee) : null,
                signDate: formData.signDate ? `${formData.signDate}T00:00:00` : null,
                startDate: formData.startDate ? `${formData.startDate}T00:00:00` : null,
                endDate: formData.endDate ? `${formData.endDate}T00:00:00` : null
            };
            await axios.post(`${API_CONTRACT}/save`, payload);
            alert("Lưu Hợp Đồng thành công!"); setIsModalOpen(false); loadData();
        } catch (e) { alert("Lỗi hệ thống khi lưu Hợp đồng!"); }
    };

    const handleDelete = async (id) => { if(window.confirm("Xóa Hợp đồng này?")) { await axios.delete(`${API_CONTRACT}/${id}`); loadData(); } };

    // ================= HANDLERS: ĐIỀU KHOẢN (TAB 2) =================
    const handleSectionChange = (e) => setSectionFormData({ ...sectionFormData, [e.target.name]: e.target.value });
    const handleAddSection = () => { setSectionFormData({ sectionId: null, cTypeId: formData.cTypeId, code: '', name: '', startDate: '', endDate: '', value: 0, excludeValue: 0, currency: 0, discount: 0, bookPolicy: 0, incomePolicy: 0, invoicePolicy: 0, priorityPolicy: 0, invoiceDay: 0, paymentDay: 0, maxPriorityValue: 0, maxPrioritySpot: 0, maxBookValue: 0, maxBookSpot: 0, status: 0, description: '', booked: 0, priorityId: '', discountAfterNet: 0, isCpp: 0, amuontCT: 0, valuesCommitment: 0 }); setIsSectionFormOpen(true); };
    const handleEditSection = (item) => { setSectionFormData({ ...item, sectionId: item.sectionId || item.id, startDate: item.startDate?.substring(0,10) || '', endDate: item.endDate?.substring(0,10) || '' }); setIsSectionFormOpen(true); };
    
    const handleSaveSection = async () => {
        if (!sectionFormData.code || !sectionFormData.name) return alert("Nhập Mã và Tên Điều Khoản!");
        try {
            const payload = {
                ...sectionFormData, contractId: formData.contractId,
                value: parseFloat(sectionFormData.value)||0, excludeValue: parseFloat(sectionFormData.excludeValue)||0,
                discount: parseFloat(sectionFormData.discount)||0, booked: parseFloat(sectionFormData.booked)||0,
                discountAfterNet: parseFloat(sectionFormData.discountAfterNet)||0, amuontCT: parseFloat(sectionFormData.amuontCT)||0,
                valuesCommitment: parseFloat(sectionFormData.valuesCommitment)||0, maxPriorityValue: parseFloat(sectionFormData.maxPriorityValue)||0,
                maxBookValue: parseFloat(sectionFormData.maxBookValue)||0,
                currency: parseInt(sectionFormData.currency)||0, status: parseInt(sectionFormData.status)||0,
                bookPolicy: parseInt(sectionFormData.bookPolicy)||0, incomePolicy: parseInt(sectionFormData.incomePolicy)||0,
                invoicePolicy: parseInt(sectionFormData.invoicePolicy)||0, priorityPolicy: parseInt(sectionFormData.priorityPolicy)||0,
                invoiceDay: parseInt(sectionFormData.invoiceDay)||0, paymentDay: parseInt(sectionFormData.paymentDay)||0,
                maxPrioritySpot: parseInt(sectionFormData.maxPrioritySpot)||0, maxBookSpot: parseInt(sectionFormData.maxBookSpot)||0,
                isCpp: parseInt(sectionFormData.isCpp)||0, cTypeId: parseInt(sectionFormData.cTypeId) || parseInt(formData.cTypeId),
                startDate: sectionFormData.startDate ? `${sectionFormData.startDate}T00:00:00` : null,
                endDate: sectionFormData.endDate ? `${sectionFormData.endDate}T00:00:00` : null
            };
            await axios.post(`${API_SECTION}/save`, payload);
            alert("Lưu Điều khoản thành công!"); setIsSectionFormOpen(false); fetchRelatedData(formData.contractId);
        } catch (e) { alert("Lỗi lưu Điều khoản!"); }
    };
    const handleDeleteSection = async (id) => { if(window.confirm("Xóa Điều khoản này?")) { await axios.delete(`${API_SECTION}/${id}`); fetchRelatedData(formData.contractId); } };

    // ================= HANDLERS: THANH TOÁN (TAB 3) =================
    const handlePaymentChange = (e) => setPaymentFormData({ ...paymentFormData, [e.target.name]: e.target.value });
    const handleAddPayment = () => { setPaymentFormData({ termId: null, sectionId: '', paymentDate: '', amount: 0, currency: 0 }); setIsPaymentFormOpen(true); };
    const handleEditPayment = (item) => { setPaymentFormData({ ...item, termId: item.termId || item.id, paymentDate: item.paymentDate?.substring(0,10) || '' }); setIsPaymentFormOpen(true); };
    const handleSavePayment = async () => {
        try {
            const payload = { ...paymentFormData, contractId: formData.contractId, amount: parseFloat(paymentFormData.amount)||0, currency: parseInt(paymentFormData.currency)||0, paymentDate: paymentFormData.paymentDate ? `${paymentFormData.paymentDate}T00:00:00` : null };
            await axios.post(`${API_PAYMENT}/save`, payload);
            alert("Lưu Thanh toán thành công!"); setIsPaymentFormOpen(false); fetchRelatedData(formData.contractId);
        } catch (e) { alert("Lỗi lưu Thanh toán!"); }
    };
    const handleDeletePayment = async (id) => { if(window.confirm("Xóa đợt thanh toán này?")) { await axios.delete(`${API_PAYMENT}/${id}`); fetchRelatedData(formData.contractId); } };

    return (
        <div className="p-8 bg-slate-50 min-h-screen font-sans">
            
            {/* --- HEADER TỔNG --- */}
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-4">
                    {/* Icon Gradient Tím giống hệt hình mẫu */}
                    <div className="bg-indigo-600 p-3.5 rounded-xl shadow-sm">
                        <FileText className="text-white" size={28} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 tracking-tight">Quản lý Hợp Đồng</h2>
                        <p className="text-sm font-medium text-slate-500 mt-0.5">Hệ thống tổng hợp hợp đồng, điều khoản và lịch thanh toán</p>
                    </div>
                </div>
                <button 
                    onClick={handleAdd} 
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg shadow-md font-bold flex items-center gap-2 transition-all"
                >
                    <Plus size={20} strokeWidth={2.5}/> Thêm Hợp Đồng Mới
                </button>
            </div>

            {/* --- CONTAINER BẢNG DANH SÁCH --- */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                
                {/* Thanh tìm kiếm */}
                <div className="p-5 border-b border-slate-100 bg-white">
                    <div className="relative w-full max-w-md">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                            type="text" 
                            placeholder="Tìm kiếm theo mã, tên hiển thị Hợp đồng..." 
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:bg-white transition-all text-sm font-medium text-slate-700"
                        />
                    </div>
                </div>

                {/* Bảng Dữ Liệu */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap">
                        <thead className="bg-transparent border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Mã HĐ</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Khách hàng</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Ngày ký</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Trạng thái</th>
                                <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider text-right">Hành động</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {contracts.map(c => (
                                <tr key={c.contractId} className="hover:bg-indigo-50/40 transition-colors group">
                                    <td className="px-6 py-4">
                                        {/* Ô mã hợp đồng có viền xám giống hệt ảnh mẫu */}
                                        <span className="px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-md font-bold text-slate-700 text-sm">
                                            {c.code}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-bold text-indigo-700 text-sm">
                                        {customers.find(cus => cus.customerId == c.customerId)?.displayName || c.customerId}
                                    </td>
                                    <td className="px-6 py-4 font-bold text-slate-600 text-sm">
                                        {c.signDate?.substring(0,10)}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2.5 py-1 rounded-md text-xs font-bold border ${c.status === 0 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
                                            {c.status === 0 ? 'Đang thực hiện' : 'Đã kết thúc'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 flex items-center justify-end gap-3">
                                        {/* Nút Cấu hình dạng Outlined (Viền) giống ảnh mẫu */}
                                        <button 
                                            onClick={()=>handleEdit(c)} 
                                            className="px-4 py-1.5 text-xs font-bold text-indigo-700 bg-white border-2 border-indigo-100 rounded-lg hover:bg-indigo-50 hover:border-indigo-300 transition-all uppercase tracking-wide opacity-90 group-hover:opacity-100"
                                        >
                                            Cấu hình chi tiết
                                        </button>
                                        
                                        {/* Nút Xóa đỏ nhạt */}
                                        <button 
                                            onClick={()=>handleDelete(c.contractId)} 
                                            className="p-1.5 text-rose-500 bg-rose-50 border border-transparent rounded-lg hover:bg-rose-100 hover:border-rose-200 transition-all opacity-80 group-hover:opacity-100"
                                        >
                                            <Trash2 size={18} strokeWidth={2.5}/>
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {contracts.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="p-12 text-center text-slate-400 font-medium">Chưa có hợp đồng nào trong hệ thống.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ========================================================= */}
            {/* MODAL 3 TABS CONTAINER (Đã tối giản CSS theo tông màu mới) */}
            {/* ========================================================= */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
                        
                        {/* Header Modal */}
                        <div className="bg-indigo-600 p-4 text-white flex justify-between items-center shrink-0 border-b border-indigo-700">
                            <h3 className="font-extrabold text-lg flex items-center gap-2"><FileText size={20}/> Hồ Sơ Hợp Đồng: <span className="bg-indigo-800 px-2 rounded">{formData.code || 'Tạo mới'}</span></h3>
                            <button onClick={()=>setIsModalOpen(false)} className="hover:bg-rose-500 p-1.5 rounded-lg transition-colors"><X strokeWidth={2.5}/></button>
                        </div>

                        {/* Thanh Tabs */}
                        <div className="flex bg-slate-50 border-b border-slate-200 px-2 shrink-0">
                            <button onClick={()=>{setActiveTab('contract'); setIsSectionFormOpen(false); setIsPaymentFormOpen(false);}} className={`flex items-center gap-2 px-6 py-3.5 text-sm font-bold transition-all ${activeTab==='contract'?'border-b-4 border-indigo-600 text-indigo-700 bg-white':'text-slate-500 hover:text-indigo-600'}`}><FileText size={18}/> 1. Hợp đồng chính</button>
                            {formData.contractId && (
                                <>
                                    <button onClick={()=>{setActiveTab('sections'); setIsPaymentFormOpen(false);}} className={`flex items-center gap-2 px-6 py-3.5 text-sm font-bold transition-all ${activeTab==='sections'?'border-b-4 border-indigo-600 text-indigo-700 bg-white':'text-slate-500 hover:text-indigo-600'}`}><BookOpen size={18}/> 2. Điều khoản & Gói</button>
                                    <button onClick={()=>{setActiveTab('payments'); setIsSectionFormOpen(false);}} className={`flex items-center gap-2 px-6 py-3.5 text-sm font-bold transition-all ${activeTab==='payments'?'border-b-4 border-indigo-600 text-indigo-700 bg-white':'text-slate-500 hover:text-indigo-600'}`}><CreditCard size={18}/> 3. Lịch thanh toán</button>
                                </>
                            )}
                        </div>

                        {/* Nội dung Modal */}
                        <div className="p-6 overflow-y-auto flex-1 bg-white" style={{ maxHeight: '70vh' }}>
                            
                            {/* TAB 1: THÔNG TIN HỢP ĐỒNG GỐC */}
                            {activeTab === 'contract' && (
                                <div className="space-y-5 animate-in fade-in">
                                    <div className="grid grid-cols-3 gap-5">
                                        <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Mã Hợp Đồng (*)</label><input type="text" name="code" value={formData.code} onChange={handleChange} className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 font-medium"/></div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-1.5">Loại Hợp đồng (*)</label>
                                            <select name="cTypeId" value={formData.cTypeId} onChange={handleChange} className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 font-medium bg-slate-50">
                                                <option value="">-- Chọn Loại HĐ --</option>
                                                <option value={3}>1 - Hợp đồng nguyên tắc</option>
                                                <option value={4}>2 - Hợp đồng thời vụ</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-1.5">Khách hàng (*)</label>
                                            <select name="customerId" value={formData.customerId} onChange={handleChange} className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 font-bold text-indigo-700 bg-indigo-50/30">
                                                <option value="">-- Chọn Khách --</option>
                                                {customers.map(c=><option key={c.customerId} value={c.customerId}>{c.displayName}</option>)}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-5 p-5 bg-slate-50 border border-slate-200 rounded-xl">
                                        <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Ngày ký</label><input type="date" name="signDate" value={formData.signDate} onChange={handleChange} className="w-full border border-slate-300 p-2.5 rounded-lg focus:border-indigo-500 outline-none text-sm font-medium"/></div>
                                        <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Hiệu lực từ</label><input type="date" name="startDate" value={formData.startDate} onChange={handleChange} className="w-full border border-slate-300 p-2.5 rounded-lg focus:border-indigo-500 outline-none text-sm font-medium"/></div>
                                        <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Hiệu lực đến</label><input type="date" name="endDate" value={formData.endDate} onChange={handleChange} className="w-full border border-slate-300 p-2.5 rounded-lg focus:border-indigo-500 outline-none text-sm font-medium"/></div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-5">
                                        <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Nguồn đăng ký</label><select name="signSource" value={formData.signSource} onChange={handleChange} className="w-full border border-slate-300 p-2.5 rounded-lg font-medium outline-none focus:border-indigo-500"><option value={0}>0 - TT Dịch vụ</option><option value={1}>1 - Đài Truyền hình</option></select></div>
                                        <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Tình trạng</label><select name="status" value={formData.status} onChange={handleChange} className="w-full border border-slate-300 p-2.5 rounded-lg font-bold text-slate-700 outline-none focus:border-indigo-500"><option value={0}>Đang thực hiện</option><option value={1}>Kết thúc</option></select></div>
                                        <div><label className="block text-xs font-bold text-slate-700 mb-1.5">ID Nhân viên quản lý</label><input type="number" name="manageEmployee" value={formData.manageEmployee} onChange={handleChange} className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500 font-medium"/></div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-5">
                                        <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Block Tài trợ</label><select name="blockId" value={formData.blockId} onChange={handleChange} className="w-full border border-slate-300 p-2.5 rounded-lg font-medium outline-none focus:border-indigo-500"><option value="">-- Thuộc Block --</option>{blocks.map(b=><option key={b.blockId} value={b.blockId}>{b.displayName}</option>)}</select></div>
                                        <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Số chương trình (CountCT)</label><input type="number" name="countCt" value={formData.countCt} onChange={handleChange} className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500 font-medium"/></div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-5">
                                        <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Nội dung</label><textarea name="content" value={formData.content} onChange={handleChange} className="w-full border border-slate-300 p-3 rounded-lg outline-none focus:border-indigo-500 text-sm font-medium" rows="2"></textarea></div>
                                        <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Ghi chú</label><textarea name="description" value={formData.description} onChange={handleChange} className="w-full border border-slate-300 p-3 rounded-lg outline-none focus:border-indigo-500 text-sm font-medium" rows="2"></textarea></div>
                                    </div>

                                    <div className="flex justify-end border-t border-slate-100 pt-5">
                                        <button onClick={handleSave} className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-2.5 rounded-lg font-bold shadow-md transition-colors">Lưu Hợp Đồng</button>
                                    </div>
                                </div>
                            )}

                            {/* TAB 2: ĐIỀU KHOẢN */}
                            {activeTab === 'sections' && (
                                <div className="animate-in slide-in-from-right duration-300">
                                    {!isSectionFormOpen ? (
                                        <div>
                                            <div className="flex justify-between items-center mb-5">
                                                <h4 className="font-extrabold text-slate-800 flex items-center gap-2"><Layers className="text-indigo-600" size={18}/> Danh sách Điều Khoản / Gói Book</h4>
                                                <button onClick={handleAddSection} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg shadow-sm font-bold text-sm transition-colors">+ Thêm Điều Khoản</button>
                                            </div>
                                            <table className="w-full text-sm text-left bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                                                <thead className="bg-slate-50 border-b border-slate-200">
                                                    <tr>
                                                        <th className="p-4 font-bold text-slate-500">Mã ĐK</th><th className="p-4 font-bold text-slate-500">Tên điều khoản</th><th className="p-4 font-bold text-slate-500">Giá trị HĐ</th><th className="p-4 font-bold text-slate-500">Trạng thái</th><th className="p-4 font-bold text-slate-500 text-center">Thao tác</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-100">
                                                    {sections.map(s => (
                                                        <tr key={s.sectionId} className="hover:bg-slate-50 transition-colors">
                                                            <td className="p-4 font-bold text-indigo-700">{s.code}</td>
                                                            <td className="p-4 font-medium text-slate-700">{s.name}</td>
                                                            <td className="p-4 font-bold text-emerald-600">{new Intl.NumberFormat().format(s.value)} {s.currency===0?'VNĐ':'USD'}</td>
                                                            <td className="p-4"><span className={`px-2 py-1 rounded text-xs font-bold border ${s.status === 0 ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-slate-100 border-slate-300 text-slate-600'}`}>{s.status===0?'Đang chạy':'Kết thúc'}</span></td>
                                                            <td className="p-4 text-center">
                                                                <button onClick={()=>handleEditSection(s)} className="text-indigo-600 hover:bg-indigo-50 p-2 rounded-lg transition-colors mx-1"><Edit size={16}/></button>
                                                                <button onClick={()=>handleDeleteSection(s.sectionId)} className="text-rose-500 hover:bg-rose-50 p-2 rounded-lg transition-colors mx-1"><Trash2 size={16}/></button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                    {sections.length===0 && <tr><td colSpan="5" className="p-10 text-center text-slate-400 font-medium">Chưa có điều khoản nào.</td></tr>}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
                                            <h4 className="font-extrabold text-indigo-700 mb-5 border-b border-slate-100 pb-3 flex items-center gap-2"><Edit size={18}/> Chi tiết Điều Khoản (Section)</h4>
                                            {/* ... (Phần Form Điều Khoản vẫn giữ nguyên logic nhưng thay style border-orange thành border-slate) ... */}
                                            <div className="grid grid-cols-2 gap-5 mb-5">
                                                <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Mã Điều khoản (*)</label><input type="text" name="code" value={sectionFormData.code} onChange={handleSectionChange} className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500 font-medium"/></div>
                                                <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Tên Điều khoản (*)</label><input type="text" name="name" value={sectionFormData.name} onChange={handleSectionChange} className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500 font-medium"/></div>
                                            </div>

                                            <div className="bg-slate-50 p-5 border border-slate-200 rounded-xl mb-5">
                                                <h5 className="font-bold text-slate-800 text-sm mb-4">Tài chính & Giá trị</h5>
                                                <div className="grid grid-cols-4 gap-5">
                                                    <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Giá trị thu (Value)</label><input type="number" name="value" value={sectionFormData.value} onChange={handleSectionChange} className="w-full border border-slate-300 p-2 rounded-lg font-bold text-emerald-600 outline-none focus:border-indigo-500"/></div>
                                                    <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Loại tiền</label><select name="currency" value={sectionFormData.currency} onChange={handleSectionChange} className="w-full border border-slate-300 p-2 rounded-lg font-bold text-slate-700 outline-none focus:border-indigo-500"><option value={0}>VNĐ</option><option value={1}>USD</option></select></div>
                                                    <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Chiết khấu (%)</label><input type="number" name="discount" value={sectionFormData.discount} onChange={handleSectionChange} className="w-full border border-slate-300 p-2 rounded-lg outline-none focus:border-indigo-500"/></div>
                                                    <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Đã book (Booked)</label><input type="number" name="booked" value={sectionFormData.booked} onChange={handleSectionChange} className="w-full border border-slate-300 p-2 rounded-lg font-bold text-indigo-600 outline-none focus:border-indigo-500"/></div>
                                                    <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Giá trị trao đổi</label><input type="number" name="excludeValue" value={sectionFormData.excludeValue} onChange={handleSectionChange} className="w-full border border-slate-300 p-2 rounded-lg outline-none focus:border-indigo-500"/></div>
                                                    <div><label className="block text-xs font-bold text-slate-700 mb-1.5">GT bản quyền (AmuontCT)</label><input type="number" name="amuontCT" value={sectionFormData.amuontCT} onChange={handleSectionChange} className="w-full border border-slate-300 p-2 rounded-lg outline-none focus:border-indigo-500"/></div>
                                                    <div><label className="block text-xs font-bold text-slate-700 mb-1.5">GT cam kết</label><input type="number" name="valuesCommitment" value={sectionFormData.valuesCommitment} onChange={handleSectionChange} className="w-full border border-slate-300 p-2 rounded-lg outline-none focus:border-indigo-500"/></div>
                                                    <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Book theo CPP?</label><select name="isCpp" value={sectionFormData.isCpp} onChange={handleSectionChange} className="w-full border border-slate-300 p-2 rounded-lg outline-none focus:border-indigo-500"><option value={0}>Không</option><option value={1}>Có</option></select></div>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-4 gap-5 mb-5">
                                                <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Book Policy</label><select name="bookPolicy" value={sectionFormData.bookPolicy} onChange={handleSectionChange} className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500 font-medium"><option value={0}>0-Tính tiền</option><option value={1}>1-Không tính tiền</option><option value={2}>2-Mua theo gói</option></select></div>
                                                <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Priority Policy</label><select name="priorityPolicy" value={sectionFormData.priorityPolicy} onChange={handleSectionChange} className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500 font-medium"><option value={0}>0-Tính tiền</option><option value={1}>1-Không tính tiền</option><option value={2}>2-Mua theo gói</option></select></div>
                                                <div><label className="block text-xs font-bold text-indigo-700 mb-1.5">Giá ưu tiên (PriorityID)</label><select name="priorityId" value={sectionFormData.priorityId} onChange={handleSectionChange} className="w-full border border-indigo-200 bg-indigo-50/50 p-2.5 rounded-lg outline-none focus:border-indigo-500 font-bold text-indigo-700"><option value="">-- Trống --</option>{priorities.map(p=><option key={p.priorityId} value={p.priorityId}>{p.name}</option>)}</select></div>
                                                <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Tình trạng</label><select name="status" value={sectionFormData.status} onChange={handleSectionChange} className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500 font-bold text-slate-700"><option value={0}>Đang thực hiện</option><option value={1}>Kết thúc</option></select></div>
                                            </div>

                                            <div className="grid grid-cols-4 gap-5 mb-6">
                                                <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Max Priority Value</label><input type="number" name="maxPriorityValue" value={sectionFormData.maxPriorityValue} onChange={handleSectionChange} className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500"/></div>
                                                <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Max Priority Spot</label><input type="number" name="maxPrioritySpot" value={sectionFormData.maxPrioritySpot} onChange={handleSectionChange} className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500"/></div>
                                                <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Ngày H.lực từ</label><input type="date" name="startDate" value={sectionFormData.startDate} onChange={handleSectionChange} className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500"/></div>
                                                <div><label className="block text-xs font-bold text-slate-700 mb-1.5">Ngày H.lực đến</label><input type="date" name="endDate" value={sectionFormData.endDate} onChange={handleSectionChange} className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500"/></div>
                                            </div>

                                            <div className="flex justify-end gap-3 pt-5 border-t border-slate-100">
                                                <button onClick={()=>setIsSectionFormOpen(false)} className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold transition-colors">Trở lại</button>
                                                <button onClick={handleSaveSection} className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold shadow-md transition-colors">Lưu Điều Khoản</button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* TAB 3: THANH TOÁN */}
                            {activeTab === 'payments' && (
                                <div className="animate-in slide-in-from-right duration-300">
                                    {!isPaymentFormOpen ? (
                                        <div>
                                            <div className="flex justify-between items-center mb-5">
                                                <h4 className="font-extrabold text-slate-800 flex items-center gap-2"><CreditCard className="text-indigo-600" size={18}/> Lịch sử & Kế hoạch Thanh Toán</h4>
                                                <button onClick={handleAddPayment} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg shadow-sm font-bold text-sm transition-colors">+ Thêm Đợt Thu</button>
                                            </div>
                                            <table className="w-full text-sm text-left bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                                                <thead className="bg-slate-50 border-b border-slate-200">
                                                    <tr>
                                                        <th className="p-4 font-bold text-slate-500">Thuộc Điều Khoản</th><th className="p-4 font-bold text-slate-500">Ngày thanh toán</th><th className="p-4 font-bold text-slate-500">Số tiền</th><th className="p-4 font-bold text-slate-500 text-center">Thao tác</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-100">
                                                    {payments.map(p => (
                                                        <tr key={p.termId} className="hover:bg-slate-50 transition-colors">
                                                            <td className="p-4 font-bold text-slate-700">{sections.find(s=>s.sectionId==p.sectionId)?.name || p.sectionId}</td>
                                                            <td className="p-4 font-medium text-slate-600">{p.paymentDate?.substring(0,10)}</td>
                                                            <td className="p-4 font-bold text-emerald-600">{new Intl.NumberFormat().format(p.amount)} {p.currency===0?'VNĐ':'USD'}</td>
                                                            <td className="p-4 text-center">
                                                                <button onClick={()=>handleEditPayment(p)} className="text-indigo-600 hover:bg-indigo-50 p-2 rounded-lg transition-colors mx-1"><Edit size={16}/></button>
                                                                <button onClick={()=>handleDeletePayment(p.termId)} className="text-rose-500 hover:bg-rose-50 p-2 rounded-lg transition-colors mx-1"><Trash2 size={16}/></button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                    {payments.length===0 && <tr><td colSpan="4" className="p-10 text-center text-slate-400 font-medium">Chưa có lịch thanh toán nào.</td></tr>}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="bg-white border border-slate-200 p-8 rounded-2xl shadow-sm w-2/3 mx-auto mt-4">
                                            <h4 className="font-extrabold text-indigo-700 mb-6 border-b border-slate-100 pb-3 flex items-center gap-2"><CreditCard size={18}/> Khai báo Thanh toán</h4>
                                            
                                            <div className="mb-5">
                                                <label className="block text-xs font-bold text-slate-700 mb-1.5">Áp dụng cho Điều khoản (*)</label>
                                                <select name="sectionId" value={paymentFormData.sectionId} onChange={handlePaymentChange} className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500 bg-slate-50 font-medium text-slate-700">
                                                    <option value="">-- Chọn Điều Khoản --</option>
                                                    {sections.map(s => <option key={s.sectionId} value={s.sectionId}>{s.code} - {s.name}</option>)}
                                                </select>
                                            </div>
                                            
                                            <div className="mb-5">
                                                <label className="block text-xs font-bold text-slate-700 mb-1.5">Ngày thanh toán (*)</label>
                                                <input type="date" name="paymentDate" value={paymentFormData.paymentDate} onChange={handlePaymentChange} className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500 font-medium text-slate-700"/>
                                            </div>
                                            
                                            <div className="grid grid-cols-3 gap-5 mb-8">
                                                <div className="col-span-2">
                                                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Số tiền thu (*)</label>
                                                    <input type="number" name="amount" value={paymentFormData.amount} onChange={handlePaymentChange} className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500 font-bold text-emerald-600 text-lg"/>
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Loại tiền</label>
                                                    <select name="currency" value={paymentFormData.currency} onChange={handlePaymentChange} className="w-full border border-slate-300 p-2.5 rounded-lg outline-none focus:border-indigo-500 font-bold text-slate-700 h-11">
                                                        <option value={0}>VNĐ</option><option value={1}>USD</option>
                                                    </select>
                                                </div>
                                            </div>
                                            
                                            <div className="flex justify-end gap-3 pt-5 border-t border-slate-100">
                                                <button onClick={()=>setIsPaymentFormOpen(false)} className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold transition-colors">Hủy</button>
                                                <button onClick={handleSavePayment} className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold shadow-md transition-colors">Lưu Đợt Thu</button>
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

export default ContractManagement;