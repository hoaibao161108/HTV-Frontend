import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Info, DollarSign, Tag, X } from 'lucide-react';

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
    
    // State cho Modal và Tabs
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('detail'); // detail, price, tns

    // Dữ liệu cho các Tab con
    const [subPrices, setSubPrices] = useState([]);
    const [subTns, setSubTns] = useState([]);

    const [formData, setFormData] = useState({
        tapeId: null, code: '', name: '', duration: 0, status: 1, 
        productId: '', customerId: '', adTypeId: '', description: '', expiredDate: ''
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

    // Hàm lấy dữ liệu liên quan khi chuyển Tab
    const fetchRelatedData = async (tapeId) => {
        try {
            const [resPrices, resTns] = await Promise.all([
                axios.get(PRICE_TAPE_URL), axios.get(TNS_URL)
            ]);
            // Lọc chỉ lấy dữ liệu của cuốn băng đang chọn
            setSubPrices(resPrices.data.filter(p => p.tapeId === tapeId));
            setSubTns(resTns.data.filter(t => t.tapeId === tapeId));
        } catch (e) { console.error("Lỗi tải dữ liệu liên quan"); }
    };

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleAdd = () => {
        setFormData({ tapeId: null, code: '', name: '', duration: 0, status: 1, productId: '', customerId: '', adTypeId: '', description: '', expiredDate: '' });
        setActiveTab('detail');
        setIsModalOpen(true);
    };

    const handleEdit = (item) => {
        setFormData({ ...item, 
            productId: item.productId || '', customerId: item.customerId || '', adTypeId: item.adTypeId || '',
            expiredDate: item.expiredDate ? item.expiredDate.split('T')[0] : ''
        });
        setActiveTab('detail');
        setIsModalOpen(true);
        fetchRelatedData(item.tapeId);
    };

    const handleSave = async () => {
        const pId = parseInt(formData.productId);
        const cId = parseInt(formData.customerId);
        if (!formData.code || !formData.name || !pId || !cId) return alert("Vui lòng điền đủ thông tin bắt buộc!");
        try {
            const payload = { ...formData, 
                productId: pId, customerId: cId, adTypeId: parseInt(formData.adTypeId),
                expiredDate: formData.expiredDate ? `${formData.expiredDate}T00:00:00` : null
            };
            await axios.post(`${TAPE_URL}/save`, payload);
            alert("Lưu thông tin băng hình thành công!");
            setIsModalOpen(false); fetchData();
        } catch (error) { alert("Lỗi lưu dữ liệu!"); }
    };

    return (
        <div className="p-6 bg-slate-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-800">Hệ Thống Quản Lý Băng Hình Tích Hợp</h2>
                <button onClick={handleAdd} className="bg-indigo-600 text-white px-4 py-2 rounded font-semibold text-sm">+ Thêm Băng mới</button>
            </div>

            {/* BẢNG DANH SÁCH CHÍNH */}
            <div className="bg-white rounded-lg shadow border overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-100 border-b">
                        <tr>
                            <th className="p-4">Mã</th><th className="p-4">Tên Băng</th>
                            <th className="p-4">Khách hàng</th><th className="p-4">Sản phẩm</th>
                            <th className="p-4 text-center">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {tapes.map(t => (
                            <tr key={t.tapeId} className="hover:bg-slate-50">
                                <td className="p-4 font-bold text-slate-700">{t.code}</td>
                                <td className="p-4">{t.name}</td>
                                <td className="p-4 text-blue-600">{customers.find(c => c.customerId == t.customerId)?.displayName || t.customerId}</td>
                                <td className="p-4 text-emerald-600">{products.find(p => (p.productID || p.productId) == t.productId)?.name || t.productId}</td>
                                <td className="p-4 text-center">
                                    <button onClick={()=>handleEdit(t)} className="bg-indigo-100 text-indigo-700 px-4 py-1.5 rounded-md text-xs font-bold hover:bg-indigo-200">
                                        CHI TIẾT & CẤU HÌNH TABS
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* MODAL ĐA NHIỆM (TABS) */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
                        
                        {/* HEADER MODAL */}
                        <div className="bg-[#004f9f] p-4 text-white flex justify-between items-center">
                            <h3 className="font-bold text-lg">Quản Lý Băng Hình: {formData.name || 'Thêm mới'}</h3>
                            <button onClick={()=>setIsModalOpen(false)} className="hover:bg-white/20 p-1 rounded-full"><X size={24}/></button>
                        </div>

                        {/* THANH TABS NAVIGATION */}
                        <div className="flex bg-slate-100 border-b px-4">
                            <button onClick={()=>setActiveTab('detail')} className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all ${activeTab==='detail' ? 'border-b-4 border-blue-600 text-blue-600 bg-white' : 'text-slate-500 hover:bg-slate-200'}`}>
                                <Info size={16}/> 1. Thông tin chi tiết
                            </button>
                            
                            {/* Hai Tab sau chỉ hiện khi đang ở chế độ SỬA (đã có tapeId) */}
                            {formData.tapeId && (
                                <>
                                    <button onClick={()=>setActiveTab('price')} className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all ${activeTab==='price' ? 'border-b-4 border-blue-600 text-blue-600 bg-white' : 'text-slate-500 hover:bg-slate-200'}`}>
                                        <DollarSign size={16}/> 2. Bảng giá theo băng
                                    </button>
                                    <button onClick={()=>setActiveTab('tns')} className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all ${activeTab==='tns' ? 'border-b-4 border-blue-600 text-blue-600 bg-white' : 'text-slate-500 hover:bg-slate-200'}`}>
                                        <Tag size={16}/> 3. Tên theo TNS
                                    </button>
                                </>
                            )}
                        </div>

                        {/* NỘI DUNG TỪNG TAB */}
                        <div className="p-6 overflow-y-auto flex-1">
                            
                            {/* TAB 1: CHI TIẾT */}
                            {activeTab === 'detail' && (
                                <div className="grid grid-cols-2 gap-6 animate-in fade-in duration-300">
                                    <div className="space-y-4">
                                        <div><label className="block text-xs font-bold uppercase text-slate-500 mb-1">Mã Băng (*)</label>
                                            <input type="text" name="code" value={formData.code} onChange={handleChange} className="w-full border-2 p-2.5 rounded-lg focus:border-blue-500 outline-none" />
                                        </div>
                                        <div><label className="block text-xs font-bold uppercase text-slate-500 mb-1">Tên Băng (*)</label>
                                            <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full border-2 p-2.5 rounded-lg focus:border-blue-500 outline-none" />
                                        </div>
                                        <div><label className="block text-xs font-bold uppercase text-slate-500 mb-1">Khách hàng (*)</label>
                                            <select name="customerId" value={formData.customerId} onChange={handleChange} className="w-full border-2 p-2.5 rounded-lg bg-blue-50">
                                                <option value="">-- Chọn Khách hàng --</option>
                                                {customers.map((c, i) => <option key={i} value={c.customerId || c.id}>{c.displayName || c.name}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div><label className="block text-xs font-bold uppercase text-slate-500 mb-1">Sản phẩm (*)</label>
                                            <select name="productId" value={formData.productId} onChange={handleChange} className="w-full border-2 p-2.5 rounded-lg bg-emerald-50">
                                                <option value="">-- Chọn Sản phẩm --</option>
                                                {products.map((p, i) => <option key={i} value={p.productID || p.productId || p.id}>{p.name}</option>)}
                                            </select>
                                        </div>
                                        <div><label className="block text-xs font-bold uppercase text-slate-500 mb-1">Thời lượng (giây)</label>
                                            <input type="number" name="duration" value={formData.duration} onChange={handleChange} className="w-full border-2 p-2.5 rounded-lg" />
                                        </div>
                                        <div><label className="block text-xs font-bold uppercase text-slate-500 mb-1">Ngày hết hạn</label>
                                            <input type="date" name="expiredDate" value={formData.expiredDate} onChange={handleChange} className="w-full border-2 p-2.5 rounded-lg" />
                                        </div>
                                    </div>
                                    <div className="col-span-2 flex justify-end gap-3 mt-4">
                                        <button onClick={()=>setIsModalOpen(false)} className="px-6 py-2 bg-slate-200 rounded-lg font-bold">Hủy bỏ</button>
                                        <button onClick={handleSave} className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold shadow-lg shadow-blue-200">Lưu thông tin chính</button>
                                    </div>
                                </div>
                            )}

                            {/* TAB 2: BẢNG GIÁ (Chế độ chỉ xem nhanh dữ liệu liên quan) */}
                            {activeTab === 'price' && (
                                <div className="animate-in slide-in-from-right duration-300">
                                    <div className="flex justify-between mb-4">
                                        <h4 className="font-bold text-slate-700">Lịch sử cấu hình giá của băng này</h4>
                                        <span className="text-xs bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full font-bold">Dữ liệu liên kết tự động</span>
                                    </div>
                                    <table className="w-full text-xs border">
                                        <thead className="bg-slate-50">
                                            <tr><th className="p-3 border">Khách hàng</th><th className="p-3 border">Giá cơ bản</th><th className="p-3 border">Ngày áp dụng</th></tr>
                                        </thead>
                                        <tbody>
                                            {subPrices.map((p, i) => (
                                                <tr key={i}><td className="p-3 border">{customers.find(c => c.customerId == p.customerId)?.displayName}</td><td className="p-3 border font-bold text-rose-600">{new Intl.NumberFormat('vi-VN').format(p.priceAmount)} VNĐ</td><td className="p-3 border">{p.dateStart?.substring(0,10)}</td></tr>
                                            ))}
                                            {subPrices.length === 0 && <tr><td colSpan="3" className="p-10 text-center text-slate-400 italic">Chưa có bảng giá riêng cho băng này. Hãy vào menu "Giá Theo Băng" để thêm.</td></tr>}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {/* TAB 3: TNS (Chế độ chỉ xem nhanh dữ liệu liên quan) */}
                            {activeTab === 'tns' && (
                                <div className="animate-in slide-in-from-right duration-300">
                                     <div className="flex justify-between mb-4">
                                        <h4 className="font-bold text-slate-700">Thông tin đối chiếu TNS</h4>
                                    </div>
                                    <div className="grid grid-cols-3 gap-4">
                                        {subTns.map((t, i) => (
                                            <div key={i} className="p-4 border-2 border-dashed border-indigo-200 rounded-xl bg-indigo-50/30">
                                                <p className="text-xs font-bold text-indigo-400 uppercase">Mã Model TNS</p>
                                                <p className="text-lg font-black text-indigo-700">{t.model}</p>
                                                <p className="text-xs font-bold text-emerald-400 uppercase mt-3">Chiến dịch (Camping)</p>
                                                <p className="font-bold text-slate-700">{t.camping}</p>
                                            </div>
                                        ))}
                                        {subTns.length === 0 && <div className="col-span-3 p-10 text-center text-slate-400 italic border-2 border-dashed rounded-xl">Chưa có thông tin TNS. Hãy vào menu "Tên Theo TNS" để cấu hình.</div>}
                                    </div>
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