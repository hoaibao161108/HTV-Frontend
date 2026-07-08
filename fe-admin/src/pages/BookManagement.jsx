import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BookOpen, Plus, Search, Edit, Trash2, X, Calendar, Tv, Video, FileSignature, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import SpotMatrix from './SpotMatrix';

const API_BOOK = 'http://localhost:8080/api/books';
const API_CHANNEL = 'http://localhost:8080/api/channels';
const API_TAPE = 'http://localhost:8080/api/tapes';
const API_SECTION = 'http://localhost:8080/api/contract-sections'; 

const BookManagement = () => {
    // ==== STATE: MA TRẬN SPOT ====
    const [isMatrixOpen, setIsMatrixOpen] = useState(false);
    const [currentBookForMatrix, setCurrentBookForMatrix] = useState(null);

    // ==== STATE: DỮ LIỆU ====
    const [books, setBooks] = useState([]);
    const [channels, setChannels] = useState([]);
    const [tapes, setTapes] = useState([]);
    const [sections, setSections] = useState([]);
    
    // ==== STATE: UI & FORM ====
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        bookId: null, sectionId: '', channelId: '', tapeId: '',
        code: '', customerCode: '', bookDate: '', startDate: '', endDate: '',
        description: '', status: 0
    });

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        try {
            const resBooks = await axios.get(API_BOOK);
            setBooks(resBooks.data);
            try { setChannels((await axios.get(API_CHANNEL)).data); } catch(e){}
            try { setTapes((await axios.get(API_TAPE)).data); } catch(e){}
            try { setSections((await axios.get(API_SECTION)).data); } catch(e){}
        } catch (error) { console.error("Lỗi tải dữ liệu Book:", error); }
    };

    // ================= HANDLERS =================
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => {
            const newData = { ...prev, [name]: value };
            if (name === 'bookDate') { newData.startDate = ''; newData.endDate = ''; }
            return newData;
        });
    };

    const handleAdd = () => {
        const today = new Date();
        const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
        setFormData({
            bookId: null, sectionId: '', channelId: '', tapeId: '',
            code: '', customerCode: '', bookDate: currentMonth, 
            startDate: '', endDate: '', description: '', status: 0
        });
        setIsModalOpen(true);
    };

    const handleEdit = (item) => {
        setFormData({
            ...item, bookId: item.bookId || item.id || item.bookID,
            bookDate: item.bookDate ? item.bookDate.substring(0, 7) : '', 
            startDate: item.startDate ? item.startDate.substring(0, 10) : '',
            endDate: item.endDate ? item.endDate.substring(0, 10) : ''
        });
        setIsModalOpen(true);
    };

   const handleSave = async () => {
        if (!formData.code || !formData.channelId || !formData.tapeId || !formData.bookDate || !formData.startDate || !formData.endDate) {
            return alert("Vui lòng nhập đầy đủ các trường có dấu (*)!");
        }

        try {
            const payload = {
                ...formData,
                sectionId: parseInt(formData.sectionId) || 0,
                channelId: parseInt(formData.channelId) || null,
                tapeId: parseInt(formData.tapeId) || null,
                customerCode: formData.customerCode ? formData.customerCode.trim() : null, 
                
                // === SỬA LỖI LÙI NGÀY MÚI GIỜ TẠI ĐÂY ===
                // Set toàn bộ thời gian về giữa trưa (12h) để chống lệch Timezone
                bookDate: `${formData.bookDate}-01T12:00:00`, 
                startDate: `${formData.startDate}T12:00:00`,
                endDate: `${formData.endDate}T12:00:00`
            };
            
            await axios.post(`${API_BOOK}/save`, payload);
            alert("Lưu Lịch Book thành công!");
            setIsModalOpen(false);
            loadData();
        } catch (error) { 
            console.error("Lỗi khi lưu Book:", error);
            alert("Lỗi khi lưu dữ liệu! Có thể Mã Lịch Book (Code) đã bị trùng hoặc lỗi server."); 
        }
    };
    
    const handleDelete = async (id) => {
        if(window.confirm("CẢNH BÁO: Xóa Lịch Book này sẽ ảnh hưởng tới các Spot bên trong. Bạn có chắc chắn?")) {
            try { await axios.delete(`${API_BOOK}/${id}`); loadData(); } catch (error) { alert("Không thể xóa Lịch Book này!"); }
        }
    };

    const filteredBooks = books.filter(b => (b.code && b.code.toLowerCase().includes(searchTerm.toLowerCase())) || (b.customerCode && b.customerCode.toLowerCase().includes(searchTerm.toLowerCase())));
    const getMinMaxDate = () => {
        if (!formData.bookDate) return { min: '', max: '' };
        const [year, month] = formData.bookDate.split('-');
        return { min: `${year}-${month}-01`, max: `${year}-${month}-${new Date(year, month, 0).getDate()}` };
    };
    const { min: minValidDate, max: maxValidDate } = getMinMaxDate();

    return (
        <div className="p-6 bg-slate-50 min-h-screen font-sans">
            {/* HEADER */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-blue-600 p-2.5 rounded-xl text-white shadow-md"><BookOpen size={24} strokeWidth={2.5} /></div>
                    <div><h2 className="text-2xl font-extrabold text-slate-900">Quản lý Lịch Book (Booking)</h2><p className="text-sm text-slate-600 font-medium mt-0.5">Lên lịch và phân bổ hợp đồng vào hệ thống phát sóng</p></div>
                </div>
                <button onClick={handleAdd} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl shadow-md font-bold flex items-center gap-2 max-w-max"><Plus size={20} strokeWidth={2.5} /> Tạo Lịch Book Mới</button>
            </div>

            {/* TÌM KIẾM */}
            <div className="bg-white p-4 rounded-t-xl border-x border-t border-slate-300 flex items-center gap-3 shadow-sm">
                <div className="relative w-full md:w-96">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Search className="text-slate-500" size={18} /></div>
                    <input type="text" placeholder="Tìm kiếm mã Lịch Book, mã Khách hàng..." className="w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm font-medium" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
            </div>

            {/* BẢNG DANH SÁCH */}
            <div className="bg-white rounded-b-xl shadow-md border border-slate-300 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap min-w-[1200px]">
                        <thead className="bg-slate-100 border-b border-slate-300 text-slate-800 text-xs uppercase font-extrabold">
                            <tr><th className="px-6 py-4">Mã Book</th><th className="px-6 py-4">Kênh (Channel)</th><th className="px-6 py-4">Băng Hình (Tape)</th><th className="px-6 py-4 text-center">Tháng Phát Sóng</th><th className="px-6 py-4 text-center">Tổng Spot</th><th className="px-6 py-4 text-center">Trạng thái</th><th className="px-6 py-4 text-center w-48">Hành động</th></tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-sm">
                            {filteredBooks.map(b => (
                                <tr key={b.bookId || b.bookID || b.id} className="hover:bg-blue-50/60 transition-colors group">
                                    <td className="px-6 py-4"><span className="font-bold text-slate-900 bg-slate-100 px-2 py-1 rounded-md border w-max mb-1 block">{b.code}</span>{b.customerCode && <span className="text-xs text-slate-500">Mã KH: {b.customerCode}</span>}</td>
                                    <td className="px-6 py-4 font-bold text-emerald-700">{channels.find(c => (c.channelId || c.id) == b.channelId)?.name || b.channelId}</td>
                                    <td className="px-6 py-4 font-bold text-indigo-700 max-w-[200px] truncate">{tapes.find(t => (t.tapeId || t.id) == b.tapeId)?.name || b.tapeId}</td>
                                    <td className="px-6 py-4 text-center"><span className="font-black text-rose-600 bg-rose-50 px-3 py-1.5 rounded-lg border">{b.bookDate?.substring(0, 7)}</span><div className="text-[11px] text-slate-500 mt-1.5">({b.startDate?.substring(0,10)} → {b.endDate?.substring(0,10)})</div></td>
                                    <td className="px-6 py-4 text-center font-black text-blue-700 text-lg">{b.spotCount || 0}</td>
                                    <td className="px-6 py-4 text-center">{b.status === 1 ? <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold"><CheckCircle2 size={14} className="inline mr-1" /> Hoạt động</span> : <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-xs font-bold"><Clock size={14} className="inline mr-1" /> Mặc định</span>}</td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <button onClick={() => { setCurrentBookForMatrix(b); setIsMatrixOpen(true); }} className="p-2 text-emerald-600 hover:bg-emerald-100 rounded-lg"><Video size={18} strokeWidth={2.5}/></button>
                                            <button onClick={() => handleEdit(b)} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg"><Edit size={18} strokeWidth={2.5}/></button>
                                            <button onClick={() => handleDelete(b.bookId || b.bookID || b.id)} className="p-2 text-rose-500 hover:bg-rose-100 rounded-lg"><Trash2 size={18} strokeWidth={2.5}/></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* MODAL FORM TẠO/SỬA BOOK (CHỈ CÓ 1 FORM DUY NHẤT) */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col border border-slate-200">
                        
                        <div className="bg-slate-800 p-5 text-white flex justify-between items-center shrink-0 border-b border-slate-700">
                            <h3 className="font-bold text-lg flex items-center gap-2"><BookOpen size={20} className="text-blue-400"/> Cấu hình Lịch Book: <span className="text-blue-300 font-extrabold">{formData.code || 'Đang tạo mới...'}</span></h3>
                            <button onClick={()=>setIsModalOpen(false)} className="hover:bg-slate-700 hover:text-rose-400 p-1.5 rounded-lg"><X size={24} strokeWidth={2.5}/></button>
                        </div>

                        <div className="p-8 overflow-y-auto flex-1 bg-slate-50/50">
                            <div className="mb-6 bg-blue-50 border border-blue-200 p-4 rounded-xl shadow-sm flex gap-3 text-blue-800">
                                <AlertCircle className="shrink-0 text-blue-600 mt-0.5" size={20} />
                                <div className="text-sm">
                                    <p className="font-bold mb-1">Quy tắc thiết lập lịch chiếu:</p>
                                    <ul className="list-disc ml-5 font-medium space-y-1">
                                        <li><strong className="text-rose-600">Tháng phát sóng (BookDate)</strong> quyết định chu kỳ quản lý. Phải lớn hơn hoặc bằng tháng hiện tại.</li>
                                        <li><strong className="text-indigo-600">Ngày bắt đầu</strong> và <strong className="text-indigo-600">Ngày kết thúc</strong> bắt buộc phải nằm gói gọn bên trong <strong className="text-rose-600">Tháng phát sóng</strong>.</li>
                                    </ul>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                {/* CỘT TRÁI */}
                                <div className="space-y-6">
                                    <h4 className="font-bold text-sm text-slate-800 uppercase tracking-wider mb-2 border-b-2 border-slate-200 pb-2">1. Định Danh & Liên Kết</h4>
                                    
                                    <div className="grid grid-cols-2 gap-4">
                                        <div><label className="block text-sm font-bold text-slate-800 mb-1.5">Số lịch Book (Code) *</label><input type="text" name="code" value={formData.code} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border rounded-lg uppercase" /></div>
                                        <div><label className="block text-sm font-bold text-slate-800 mb-1.5">Mã KH (CustomerCode)</label><input type="text" name="customerCode" value={formData.customerCode} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border rounded-lg uppercase" /></div>
                                    </div>

                                    <div>
                                        <label className="flex items-center gap-1.5 text-sm font-bold text-slate-800 mb-1.5"><FileSignature size={16} className="text-amber-600"/> Điều khoản Hợp đồng (Section)</label>
                                        <select name="sectionId" value={formData.sectionId} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border rounded-lg">
                                            <option value="">-- Chọn Điều khoản HĐ (Tùy chọn) --</option>
                                            {sections.map(s => <option key={s.sectionID || s.id} value={s.sectionID || s.id}>{s.name || s.sectionID || s.id}</option>)}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="flex items-center gap-1.5 text-sm font-bold text-slate-800 mb-1.5"><Tv size={16} className="text-emerald-600"/> Kênh phát sóng *</label>
                                        <select name="channelId" value={formData.channelId} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border rounded-lg">
                                            <option value="">-- Chọn Kênh --</option>
                                            {channels.map(c => <option key={c.channelId || c.id} value={c.channelId || c.id}>{c.name}</option>)}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="flex items-center gap-1.5 text-sm font-bold text-slate-800 mb-1.5"><Video size={16} className="text-indigo-600"/> Băng hình (Tape) *</label>
                                        <select name="tapeId" value={formData.tapeId} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border rounded-lg">
                                            <option value="">-- Chọn Cuốn Băng --</option>
                                            {tapes.map(t => <option key={t.tapeId || t.id} value={t.tapeId || t.id}>[{t.code}] {t.name}</option>)}
                                        </select>
                                    </div>
                                </div>

                                {/* CỘT PHẢI */}
                                <div className="space-y-6">
                                    <h4 className="font-bold text-sm text-blue-700 uppercase tracking-wider mb-2 border-b-2 border-blue-100 pb-2">2. Cấu hình Thời Gian</h4>
                                    
                                    <div className="bg-rose-50 border border-rose-200 p-5 rounded-xl">
                                        <label className="flex items-center gap-1.5 text-sm font-bold text-rose-800 mb-2"><Calendar size={18}/> Tháng phát sóng (BookDate) *</label>
                                        <input type="month" name="bookDate" value={formData.bookDate} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border rounded-lg text-rose-700 font-bold" />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div><label className="block text-sm font-bold text-slate-800 mb-1.5">Ngày Bắt đầu *</label><input type="date" name="startDate" value={formData.startDate} onChange={handleChange} min={minValidDate} max={maxValidDate} disabled={!formData.bookDate} className="w-full px-4 py-2.5 bg-white border rounded-lg disabled:bg-slate-100" /></div>
                                        <div><label className="block text-sm font-bold text-slate-800 mb-1.5">Ngày Kết thúc *</label><input type="date" name="endDate" value={formData.endDate} onChange={handleChange} min={formData.startDate || minValidDate} max={maxValidDate} disabled={!formData.bookDate} className="w-full px-4 py-2.5 bg-white border rounded-lg disabled:bg-slate-100" /></div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div><label className="block text-sm font-bold text-slate-800 mb-1.5">Trạng thái (Status)</label><select name="status" value={formData.status} onChange={handleChange} className="w-full px-4 py-2.5 bg-white border rounded-lg"><option value={0}>0 - Mặc định (Khởi tạo)</option><option value={1}>1 - Đang chạy</option></select></div>
                                        <div><label className="block text-sm font-bold text-slate-800 mb-1.5">Tổng Spot hiện tại</label><input type="text" disabled value={formData.bookId ? (formData.spotCount || 0) : 0} className="w-full px-4 py-2.5 bg-slate-100 border rounded-lg font-black text-slate-400 text-center" /></div>
                                    </div>

                                    <div><label className="block text-sm font-bold text-slate-800 mb-1.5">Ghi chú (Description)</label><textarea name="description" value={formData.description} onChange={handleChange} rows="2" className="w-full px-4 py-2.5 bg-white border rounded-lg" placeholder="Nhập ghi chú..."></textarea></div>
                                </div>
                            </div>
                        </div>

                        <div className="px-6 py-4 bg-white border-t border-slate-200 flex justify-end gap-3 shrink-0 rounded-b-2xl">
                            <button onClick={()=>setIsModalOpen(false)} className="px-5 py-2.5 text-sm bg-white border border-slate-300 hover:bg-slate-100 font-bold rounded-lg">Hủy bỏ</button>
                            <button onClick={handleSave} className="px-6 py-2.5 text-sm bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg flex items-center gap-2"><Edit size={16}/> Lưu Thông Tin</button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL MA TRẬN */}
            {isMatrixOpen && currentBookForMatrix && (
                <SpotMatrix bookInfo={currentBookForMatrix} onClose={() => { setIsMatrixOpen(false); loadData(); }} />
            )}
        </div>
    );
};

export default BookManagement;