import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Video, Info, DollarSign, Tag, X, Edit, Trash2, Plus, Search, Building2, Package, CheckCircle2, ListPlus } from 'lucide-react';

const TAPE_URL = 'http://localhost:8080/api/tapes';
const CUSTOMER_URL = 'http://localhost:8080/api/customers';
const PRODUCT_URL = 'http://localhost:8080/api/products';
const ADTYPE_URL = 'http://localhost:8080/api/ad-types';
const PRICE_TAPE_URL = 'http://localhost:8080/api/price-tape-customers';
const TNS_URL = 'http://localhost:8080/api/tape-name-tns';

const TapeManagement = () => {
    const [tapes, setTapes] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [products, setProducts] = useState([]);
    const [adTypes, setAdTypes] = useState([]);
    
    const [searchTerm, setSearchTerm] = useState('');
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('detail'); 

    const [subPrices, setSubPrices] = useState([]);
    const [subTns, setSubTns] = useState([]);

    const [formData, setFormData] = useState({
        tapeId: null, code: '', name: '', duration: 0, status: 1, 
        productId: '', customerId: '', adTypeId: '', description: '', expiredDate: ''
    });

    const [isPriceFormOpen, setIsPriceFormOpen] = useState(false);
    
    // Đã bổ sung priorityAmount vào Form State
    const [priceFormData, setPriceFormData] = useState({
        priceTapeId: null, customerId: '', priceAmount: '', priorityAmount: '', dateStart: '', dateEnd: '', description: ''
    });

    const [isTnsFormOpen, setIsTnsFormOpen] = useState(false);
    const [tnsFormData, setTnsFormData] = useState({
        tapeNameId: null, model: '', camping: '', description: ''
    });

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        try {
            const [resTapes, resCus, resAd] = await Promise.all([
                axios.get(TAPE_URL), axios.get(CUSTOMER_URL), axios.get(ADTYPE_URL)
            ]);
            setTapes(resTapes.data);
            setCustomers(resCus.data);
            setAdTypes(resAd.data);
            try {
                const resProd = await axios.get(PRODUCT_URL);
                setProducts(resProd.data);
            } catch(e) { console.warn("Chưa có API Product"); }
        } catch (error) { console.error("Lỗi tải dữ liệu:", error); }
    };

    const fetchRelatedData = async (tapeId) => {
        try {
            const [resPrices, resTns] = await Promise.all([
                axios.get(PRICE_TAPE_URL), axios.get(TNS_URL)
            ]);
            setSubPrices(resPrices.data.filter(p => p.tapeId === tapeId));
            setSubTns(resTns.data.filter(t => t.tapeId === tapeId));
        } catch (e) { console.error("Lỗi tải dữ liệu liên quan"); }
    };

    // ================= TAB 1: BĂNG HÌNH =================
    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleAdd = () => {
        setFormData({ tapeId: null, code: '', name: '', duration: 0, status: 1, productId: '', customerId: '', adTypeId: '', description: '', expiredDate: '' });
        setActiveTab('detail');
        setIsModalOpen(true);
        setIsPriceFormOpen(false);
        setIsTnsFormOpen(false);
    };

    const handleEdit = (item) => {
        setFormData({ ...item, 
            productId: item.productId || '', customerId: item.customerId || '', adTypeId: item.adTypeId || '',
            expiredDate: item.expiredDate ? item.expiredDate.split('T')[0] : ''
        });
        setActiveTab('detail');
        setIsModalOpen(true);
        setIsPriceFormOpen(false);
        setIsTnsFormOpen(false);
        fetchRelatedData(item.tapeId);
    };

    const handleSave = async () => {
        const pId = parseInt(formData.productId);
        const cId = parseInt(formData.customerId);
        const aId = parseInt(formData.adTypeId);
        
        if (!formData.code || !formData.name || !pId || !cId || !aId) {
            return alert("Vui lòng điền đầy đủ tất cả thông tin bắt buộc (có dấu *)!");
        }
        try {
            const payload = { ...formData, 
                productId: pId, customerId: cId, adTypeId: aId,
                expiredDate: formData.expiredDate ? `${formData.expiredDate}T00:00:00` : null
            };
            await axios.post(`${TAPE_URL}/save`, payload);
            alert("Lưu thông tin băng hình thành công!");
            setIsModalOpen(false); fetchData();
        } catch (error) { alert("Lỗi lưu dữ liệu!"); }
    };

    const handleDeleteTape = async (id) => {
        if (window.confirm("CẢNH BÁO: Bạn có chắc chắn muốn xóa Băng hình này? Mọi dữ liệu cấu hình liên quan có thể sẽ bị mất!")) {
            try {
                await axios.delete(`${TAPE_URL}/${id}`);
                alert("Xóa băng hình thành công!");
                fetchData(); 
            } catch (error) {
                console.error("Lỗi khi xóa băng hình:", error);
                alert("Không thể xóa! Băng hình này có thể đang bị ràng buộc dữ liệu ở các bảng khác.");
            }
        }
    };

    // ================= TAB 2: BẢNG GIÁ =================
    const handlePriceChange = (e) => setPriceFormData({ ...priceFormData, [e.target.name]: e.target.value });

    const handleAddPrice = () => {
        // Khởi tạo priorityAmount = 0 để tránh lỗi SQL
        setPriceFormData({ priceTapeId: null, customerId: formData.customerId, priceAmount: '', priorityAmount: 0, dateStart: '', dateEnd: '', description: '' });
        setIsPriceFormOpen(true);
    };

    const handleEditPrice = (item) => {
        setPriceFormData({
            ...item,
            priceTapeId: item.priceTapeId || item.id,
            priorityAmount: item.priorityAmount || 0, // Kéo priorityAmount lên form
            dateStart: item.dateStart ? item.dateStart.substring(0, 10) : '',
            dateEnd: item.dateEnd ? item.dateEnd.substring(0, 10) : ''
        });
        setIsPriceFormOpen(true);
    };

    const handleSavePrice = async () => {
        if (!priceFormData.customerId || priceFormData.priceAmount === '') return alert("Vui lòng chọn khách hàng và nhập Đơn giá!");
        try {
            const payload = {
                ...priceFormData,
                tapeId: formData.tapeId,
                priceAmount: parseFloat(priceFormData.priceAmount) || 0,
                priorityAmount: parseFloat(priceFormData.priorityAmount) || 0, // Ép kiểu PriorityAmount gửi xuống
                dateStart: priceFormData.dateStart ? `${priceFormData.dateStart}T00:00:00` : null,
                dateEnd: priceFormData.dateEnd ? `${priceFormData.dateEnd}T00:00:00` : null
            };
            await axios.post(`${PRICE_TAPE_URL}/save`, payload);
            alert("Lưu mức giá thành công!");
            setIsPriceFormOpen(false);
            fetchRelatedData(formData.tapeId);
        } catch (error) { 
            console.error(error);
            alert("Lỗi lưu bảng giá!"); 
        }
    };

    const handleDeletePrice = async (id) => {
        if(window.confirm("Bạn có chắc muốn xóa mức giá này?")) {
            try {
                await axios.delete(`${PRICE_TAPE_URL}/${id}`);
                fetchRelatedData(formData.tapeId);
            } catch (e) { alert("Lỗi xóa dữ liệu!"); }
        }
    };

    // ================= TAB 3: TNS =================
    const handleTnsChange = (e) => setTnsFormData({ ...tnsFormData, [e.target.name]: e.target.value });

    const handleAddTns = () => {
        setTnsFormData({ tapeNameId: null, model: '', camping: '', description: '' });
        setIsTnsFormOpen(true);
    };

    const handleEditTns = (item) => {
        setTnsFormData({ ...item, tapeNameId: item.tapeNameId || item.id });
        setIsTnsFormOpen(true);
    };

    const handleSaveTns = async () => {
        if (!tnsFormData.model || !tnsFormData.camping) return alert("Vui lòng nhập Mã Model và tên Chiến dịch!");
        try {
            const payload = { ...tnsFormData, tapeId: formData.tapeId };
            await axios.post(`${TNS_URL}/save`, payload);
            alert("Lưu thông tin TNS thành công!");
            setIsTnsFormOpen(false);
            fetchRelatedData(formData.tapeId);
        } catch (error) { alert("Lỗi lưu thông tin TNS!"); }
    };

    const handleDeleteTns = async (id) => {
        if(window.confirm("Bạn có chắc muốn xóa cấu hình TNS này?")) {
            try {
                await axios.delete(`${TNS_URL}/${id}`);
                fetchRelatedData(formData.tapeId);
            } catch (e) { alert("Lỗi xóa dữ liệu!"); }
        }
    };

    // Thuật toán Lọc tìm kiếm
    const filteredTapes = tapes.filter(t => 
        (t.code && t.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (t.name && t.name.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="p-6 bg-slate-50 min-h-screen font-sans">
            {/* --- HEADER KHU VỰC --- */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-md">
                        <Video size={24} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Hồ Sơ Băng Hình Tổng Hợp</h2>
                        <p className="text-sm text-slate-600 font-medium mt-0.5">Quản lý kho băng, liên kết khách hàng, TNS và cấu hình giá</p>
                    </div>
                </div>
                <button 
                    onClick={handleAdd}
                    className="bg-indigo-600 hover:bg-indigo-700 transition-all duration-200 text-white px-5 py-2.5 rounded-xl shadow-md font-bold flex items-center gap-2 max-w-max"
                >
                    <Plus size={20} strokeWidth={2.5} /> Thêm Băng Mới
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
                        placeholder="Tìm kiếm theo mã băng, tên băng..." 
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-medium text-sm shadow-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* --- BẢNG HIỂN THỊ DANH SÁCH BĂNG --- */}
            <div className="bg-white rounded-b-xl shadow-md border border-slate-300 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap min-w-[1000px]">
                        <thead className="bg-slate-100 border-b border-slate-300 text-slate-800 text-xs uppercase tracking-wider font-extrabold">
                            <tr>
                                <th className="px-6 py-4">Mã Băng</th>
                                <th className="px-6 py-4">Tên Cuốn Băng</th>
                                <th className="px-6 py-4">Khách Hàng (Sở Hữu)</th>
                                <th className="px-6 py-4">Sản Phẩm (Nội Dung)</th>
                                <th className="px-6 py-4 text-center">Trạng Thái</th>
                                <th className="px-6 py-4 text-center w-40">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-sm">
                            {filteredTapes.map(t => (
                                <tr key={t.tapeId} className="hover:bg-indigo-50/60 transition-colors group">
                                    <td className="px-6 py-4">
                                        <span className="font-bold text-slate-900 bg-slate-100 px-3 py-1.5 rounded-md border border-slate-300">
                                            {t.code}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-bold text-indigo-700">{t.name}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2 text-slate-700 font-semibold">
                                            <Building2 size={16} className="text-slate-400"/>
                                            {customers.find(c => c.customerId == t.customerId)?.displayName || t.customerId}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2 text-emerald-700 font-semibold">
                                            <Package size={16} className="text-emerald-400"/>
                                            {products.find(p => (p.productID || p.productId) == t.productId)?.name || t.productId}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        {t.status === 1 ? (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold border border-emerald-200">
                                                <CheckCircle2 size={14} /> Hoạt động
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-xs font-bold border border-slate-300">
                                                Ngừng SD
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <button 
                                                onClick={()=>handleEdit(t)} 
                                                className="bg-white border border-indigo-200 text-indigo-600 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-sm mx-auto"
                                            >
                                                CẤU HÌNH TABS
                                            </button>
                                            <button 
                                                onClick={() => handleDeleteTape(t.tapeId)} 
                                                className="p-2 text-rose-500 hover:bg-rose-100 rounded-lg transition-colors border border-transparent hover:border-rose-200" 
                                                title="Xóa Băng Hình"
                                            >
                                                <Trash2 size={18} strokeWidth={2.5}/>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredTapes.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                                        <Video size={48} className="mx-auto mb-3 opacity-30" />
                                        <p className="font-semibold text-base">Không tìm thấy Băng Hình nào.</p>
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
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200 border border-slate-200">
                        
                        {/* Modal Header */}
                        <div className="bg-slate-800 p-5 text-white flex justify-between items-center shrink-0 border-b border-slate-700">
                            <h3 className="font-bold text-lg flex items-center gap-2">
                                <Video size={20} className="text-indigo-400"/> 
                                Hồ Sơ Băng Hình: <span className="text-indigo-300 font-extrabold">{formData.name || 'Đang tạo mới...'}</span>
                            </h3>
                            <button onClick={()=>setIsModalOpen(false)} className="hover:bg-slate-700 hover:text-rose-400 p-1.5 rounded-lg transition-colors">
                                <X size={24} strokeWidth={2.5}/>
                            </button>
                        </div>

                        {/* THANH ĐIỀU HƯỚNG TABS */}
                        <div className="flex bg-slate-50 border-b border-slate-200 px-6 pt-2 shrink-0 overflow-x-auto hide-scrollbar">
                            <button 
                                onClick={()=>{setActiveTab('detail'); setIsPriceFormOpen(false); setIsTnsFormOpen(false);}} 
                                className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all whitespace-nowrap border-b-2 ${
                                    activeTab === 'detail' 
                                    ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-lg' 
                                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-t-lg'
                                }`}
                            >
                                <Info size={16}/> 1. Thông tin Chi tiết
                            </button>
                            
                            {formData.tapeId && (
                                <>
                                    <button 
                                        onClick={()=>{setActiveTab('price'); setIsTnsFormOpen(false);}} 
                                        className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all whitespace-nowrap border-b-2 ${
                                            activeTab === 'price' 
                                            ? 'border-emerald-600 text-emerald-700 bg-white rounded-t-lg' 
                                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-t-lg'
                                        }`}
                                    >
                                        <DollarSign size={16}/> 2. Cấu Hình Giá
                                    </button>
                                    <button 
                                        onClick={()=>{setActiveTab('tns'); setIsPriceFormOpen(false);}} 
                                        className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all whitespace-nowrap border-b-2 ${
                                            activeTab === 'tns' 
                                            ? 'border-violet-600 text-violet-700 bg-white rounded-t-lg' 
                                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-t-lg'
                                        }`}
                                    >
                                        <Tag size={16}/> 3. Đối chiếu TNS
                                    </button>
                                </>
                            )}
                        </div>

                        {/* NỘI DUNG TABS */}
                        <div className="p-8 overflow-y-auto flex-1 bg-white min-h-[450px]">
                            
                            {/* ================= TAB 1: THÔNG TIN CHI TIẾT ================= */}
                            {activeTab === 'detail' && (
                                <div className="animate-in fade-in duration-300">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
                                        <div className="space-y-5">
                                            <h4 className="font-bold text-sm text-indigo-700 uppercase tracking-wider mb-2 border-b-2 border-indigo-100 pb-2">Định danh Băng</h4>
                                            
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Mã Băng <span className="text-rose-600">*</span></label>
                                                    <input type="text" name="code" value={formData.code} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-900 text-sm shadow-sm uppercase" />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Trạng thái</label>
                                                    <select name="status" value={formData.status} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-900 text-sm shadow-sm">
                                                        <option value={1}>Hoạt động</option>
                                                        <option value={0}>Ngừng sử dụng</option>
                                                    </select>
                                                </div>
                                            </div>
                                            
                                            <div>
                                                <label className="block text-sm font-bold text-slate-800 mb-1.5">Tên Cuốn Băng <span className="text-rose-600">*</span></label>
                                                <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-900 text-sm shadow-sm" />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-bold text-slate-800 mb-1.5">Ghi chú thêm</label>
                                                <textarea name="description" value={formData.description} onChange={handleChange} rows="3" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-700 text-sm shadow-sm resize-none"></textarea>
                                            </div>
                                        </div>

                                        <div className="space-y-5">
                                            <h4 className="font-bold text-sm text-indigo-700 uppercase tracking-wider mb-2 border-b-2 border-indigo-100 pb-2">Liên kết Dữ liệu</h4>
                                            
                                            <div>
                                                <label className="block text-sm font-bold text-slate-800 mb-1.5">Khách hàng sở hữu <span className="text-rose-600">*</span></label>
                                                <select name="customerId" value={formData.customerId} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-900 text-sm shadow-sm">
                                                    <option value="">-- Chọn Khách hàng --</option>
                                                    {customers.map((c) => <option key={c.customerId} value={c.customerId || c.id}>{c.displayName || c.name}</option>)}
                                                </select>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-bold text-slate-800 mb-1.5">Sản phẩm Nội dung <span className="text-rose-600">*</span></label>
                                                <select name="productId" value={formData.productId} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-900 text-sm shadow-sm">
                                                    <option value="">-- Chọn Sản phẩm --</option>
                                                    {products.map((p) => <option key={p.productID || p.productId || p.id} value={p.productID || p.productId || p.id}>{p.name}</option>)}
                                                </select>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-bold text-slate-800 mb-1.5">Loại Băng (Định dạng) <span className="text-rose-600">*</span></label>
                                                <select name="adTypeId" value={formData.adTypeId} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-900 text-sm shadow-sm">
                                                    <option value="">-- Chọn Loại Băng --</option>
                                                    {adTypes.map((a) => <option key={a.adTypeId || a.id} value={a.adTypeId || a.id}>{a.name}</option>)}
                                                </select>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Thời lượng (giây)</label>
                                                    <input type="number" name="duration" value={formData.duration} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-900 text-sm shadow-sm text-center" />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Ngày hết hạn (Nếu có)</label>
                                                    <input type="date" name="expiredDate" value={formData.expiredDate} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-900 text-sm shadow-sm" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="flex justify-end gap-3 pt-5 border-t border-slate-100">
                                        <button onClick={()=>setIsModalOpen(false)} className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold rounded-lg shadow-sm transition-colors text-sm">
                                            Đóng lại
                                        </button>
                                        <button onClick={handleSave} className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md transition-colors text-sm flex items-center gap-2">
                                            <Edit size={16}/> Lưu Thông Tin Băng
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* ================= TAB 2: CẤU HÌNH BẢNG GIÁ ================= */}
                            {activeTab === 'price' && (
                                <div className="animate-in fade-in duration-300 h-full">
                                    {!isPriceFormOpen ? (
                                        <div className="flex flex-col h-full">
                                            <div className="flex justify-between items-center mb-4">
                                                <h4 className="font-bold text-emerald-800 flex items-center gap-2"><ListPlus size={20}/> Danh sách Cấu hình Giá riêng</h4>
                                                <button onClick={handleAddPrice} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-md flex items-center gap-2 transition-colors">
                                                    <Plus size={16}/> Thêm Giá Mới
                                                </button>
                                            </div>
                                            <div className="bg-white border border-emerald-100 rounded-xl shadow-sm overflow-hidden flex-1">
                                                <table className="w-full text-sm text-left whitespace-nowrap">
                                                    <thead className="bg-emerald-50 border-b border-emerald-100 text-emerald-800 uppercase font-extrabold text-xs">
                                                        <tr>
                                                            <th className="p-4">Khách Hàng Áp Dụng</th>
                                                            <th className="p-4 text-right">Đơn Giá</th>
                                                            <th className="p-4 text-right">Giá Ưu Tiên</th>
                                                            <th className="p-4 text-center">Hiệu Lực Từ</th>
                                                            <th className="p-4 text-center">Hiệu Lực Đến</th>
                                                            <th className="p-4 text-center w-32">Thao tác</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-emerald-50">
                                                        {subPrices.map((p, i) => (
                                                            <tr key={i} className="hover:bg-emerald-50/30 transition-colors group">
                                                                <td className="p-4 font-bold text-slate-800">
                                                                    {customers.find(c => c.customerId == p.customerId)?.displayName || p.customerId}
                                                                </td>
                                                                <td className="p-4 font-black text-rose-600 text-right text-base">
                                                                    {new Intl.NumberFormat('vi-VN').format(p.priceAmount)} <span className="text-xs text-rose-400 font-bold">VNĐ</span>
                                                                </td>
                                                                <td className="p-4 font-black text-emerald-600 text-right text-base">
                                                                    {new Intl.NumberFormat('vi-VN').format(p.priorityAmount || 0)} <span className="text-xs text-emerald-400 font-bold">VNĐ</span>
                                                                </td>
                                                                <td className="p-4 text-center font-medium text-emerald-700">{p.dateStart?.substring(0,10) || '---'}</td>
                                                                <td className="p-4 text-center font-medium text-amber-600">{p.dateEnd?.substring(0,10) || 'Vô thời hạn'}</td>
                                                                <td className="p-4 text-center">
                                                                    <div className="flex items-center justify-center gap-2 opacity-90 group-hover:opacity-100 transition-opacity">
                                                                        <button onClick={()=>handleEditPrice(p)} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-md transition-colors" title="Sửa"><Edit size={16} strokeWidth={2.5}/></button>
                                                                        <button onClick={()=>handleDeletePrice(p.priceTapeId || p.id)} className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-md transition-colors" title="Xóa"><Trash2 size={16} strokeWidth={2.5}/></button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                        {subPrices.length === 0 && (
                                                            <tr><td colSpan="6" className="p-12 text-center text-slate-400 font-medium">Chưa có mức giá riêng biệt nào được thiết lập.</td></tr>
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="bg-white border-2 border-emerald-100 rounded-2xl p-8 shadow-sm relative max-w-3xl mx-auto">
                                            <h4 className="font-extrabold text-emerald-800 mb-6 border-b border-emerald-100 pb-3 flex items-center gap-2">
                                                <DollarSign size={20} className="text-emerald-600"/> Cập nhật chi tiết Giá
                                            </h4>
                                            
                                            <div className="space-y-5 mb-6">
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Khách hàng áp dụng <span className="text-rose-600">*</span></label>
                                                    <select name="customerId" value={priceFormData.customerId} onChange={handlePriceChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-slate-900 text-sm shadow-sm">
                                                        <option value="">-- Chọn Khách hàng --</option>
                                                        {customers.map(c => <option key={c.customerId} value={c.customerId}>{c.displayName || c.name}</option>)}
                                                    </select>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                    <div>
                                                        <label className="block text-sm font-bold text-slate-800 mb-1.5">Đơn giá áp dụng (VNĐ) <span className="text-rose-600">*</span></label>
                                                        <div className="relative">
                                                            <input type="number" name="priceAmount" value={priceFormData.priceAmount} onChange={handlePriceChange} className="w-full pl-4 pr-12 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 outline-none font-black text-rose-600 text-lg shadow-sm" placeholder="0" />
                                                            <span className="absolute right-4 top-3.5 text-sm font-bold text-slate-400">VNĐ</span>
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm font-bold text-slate-800 mb-1.5">Giá Ưu Tiên (Priority) <span className="text-rose-600">*</span></label>
                                                        <div className="relative">
                                                            <input type="number" name="priorityAmount" value={priceFormData.priorityAmount} onChange={handlePriceChange} className="w-full pl-4 pr-12 py-2.5 bg-emerald-50 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-black text-emerald-700 text-lg shadow-sm" placeholder="0" />
                                                            <span className="absolute right-4 top-3.5 text-sm font-bold text-slate-400">VNĐ</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-5">
                                                    <div>
                                                        <label className="block text-sm font-bold text-slate-800 mb-1.5">Hiệu lực Từ ngày</label>
                                                        <input type="date" name="dateStart" value={priceFormData.dateStart} onChange={handlePriceChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-medium text-slate-900 text-sm shadow-sm" />
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm font-bold text-slate-800 mb-1.5">Đến ngày</label>
                                                        <input type="date" name="dateEnd" value={priceFormData.dateEnd} onChange={handlePriceChange} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-medium text-slate-900 text-sm shadow-sm" />
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Ghi chú điều kiện áp dụng</label>
                                                    <textarea name="description" value={priceFormData.description} onChange={handlePriceChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none font-medium text-slate-700 text-sm shadow-sm resize-none" rows="2"></textarea>
                                                </div>
                                            </div>
                                            
                                            <div className="flex justify-end gap-3 pt-5 border-t border-slate-100">
                                                <button onClick={()=>setIsPriceFormOpen(false)} className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg font-bold text-sm shadow-sm transition-colors">Hủy</button>
                                                <button onClick={handleSavePrice} className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-sm shadow-md transition-colors flex items-center gap-2">
                                                    <Edit size={16}/> Lưu Giá
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* ================= TAB 3: ĐỐI CHIẾU TNS ================= */}
                            {activeTab === 'tns' && (
                                <div className="animate-in fade-in duration-300 h-full">
                                    {!isTnsFormOpen ? (
                                        <div className="flex flex-col h-full">
                                            <div className="flex justify-between items-center mb-6">
                                                <h4 className="font-bold text-violet-800 flex items-center gap-2"><ListPlus size={20}/> Danh sách Mã Đối chiếu TNS</h4>
                                                <button onClick={handleAddTns} className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-md flex items-center gap-2 transition-colors">
                                                    <Plus size={16}/> Thêm TNS Mới
                                                </button>
                                            </div>
                                            
                                            {/* HIỂN THỊ TNS DẠNG GRID CARDS NỔI BẬT */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                                {subTns.map((t, i) => (
                                                    <div key={i} className="p-5 border border-violet-200 rounded-2xl bg-gradient-to-br from-violet-50 to-white shadow-sm relative group transition-all hover:border-violet-400 hover:shadow-md">
                                                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1.5 bg-white p-1 rounded-lg shadow-sm border border-slate-100">
                                                            <button onClick={()=>handleEditTns(t)} className="text-blue-600 hover:bg-blue-100 p-1.5 rounded-md"><Edit size={16}/></button>
                                                            <button onClick={()=>handleDeleteTns(t.tapeNameId || t.id)} className="text-rose-600 hover:bg-rose-100 p-1.5 rounded-md"><Trash2 size={16}/></button>
                                                        </div>
                                                        <p className="text-[11px] font-black text-violet-500 uppercase tracking-wider mb-1">Mã Model (TNS)</p>
                                                        <p className="text-xl font-black text-violet-900 mb-4">{t.model}</p>
                                                        
                                                        <div className="bg-white rounded-xl p-3 border border-violet-100">
                                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Chiến dịch (Campaign)</p>
                                                            <p className="font-bold text-slate-800 truncate" title={t.camping}>{t.camping}</p>
                                                        </div>
                                                        {t.description && (
                                                            <p className="text-xs text-slate-500 mt-3 italic line-clamp-2">{t.description}</p>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                            {subTns.length === 0 && (
                                                <div className="p-12 text-center text-slate-400 font-medium border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50">
                                                    Băng này chưa có thiết lập đối chiếu TNS. Hãy bấm "Thêm TNS Mới".
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="bg-white border-2 border-violet-100 rounded-2xl p-8 shadow-sm relative max-w-2xl mx-auto">
                                            <h4 className="font-extrabold text-violet-800 mb-6 border-b border-violet-100 pb-3 flex items-center gap-2">
                                                <Tag size={20} className="text-violet-600"/> Cập nhật Thông tin TNS
                                            </h4>
                                            
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Mã Model TNS <span className="text-rose-600">*</span></label>
                                                    <input type="text" name="model" value={tnsFormData.model} onChange={handleTnsChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500 focus:bg-white outline-none font-bold text-slate-900 text-sm shadow-sm" placeholder="VD: TNS-2025-001" />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Chiến dịch / Campaign <span className="text-rose-600">*</span></label>
                                                    <input type="text" name="camping" value={tnsFormData.camping} onChange={handleTnsChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500 focus:bg-white outline-none font-bold text-slate-900 text-sm shadow-sm" placeholder="VD: Tết Nguyên Đán 2026" />
                                                </div>
                                                <div className="col-span-2">
                                                    <label className="block text-sm font-bold text-slate-800 mb-1.5">Ghi chú</label>
                                                    <textarea name="description" value={tnsFormData.description} onChange={handleTnsChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500 focus:bg-white outline-none font-medium text-slate-700 text-sm shadow-sm resize-none" rows="3"></textarea>
                                                </div>
                                            </div>
                                            
                                            <div className="flex justify-end gap-3 pt-5 border-t border-slate-100">
                                                <button onClick={()=>setIsTnsFormOpen(false)} className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg font-bold text-sm shadow-sm transition-colors">Hủy</button>
                                                <button onClick={handleSaveTns} className="px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg font-bold text-sm shadow-md transition-colors flex items-center gap-2">
                                                    <Edit size={16}/> Lưu TNS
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

export default TapeManagement;