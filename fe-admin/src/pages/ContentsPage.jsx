import { useEffect, useState } from "react";
import axios from "axios";
import { Clapperboard, Plus, Search, Edit, Trash2, X, CheckCircle2, XCircle, FileVideo } from "lucide-react";

const API_URL = "http://localhost:8080/api/contents";

const EMPTY_FORM = {
    code: "", originalTitle: "", vietNamTitle: "",
    originalEpisode: "", originalDuration: "", targetID: "",
    description: "", prImages: "", prost: "", prBehindTheSing: "",
    prOther: "", scriptEnglish: "", scriptVietNam: "", scriptChina: "",
    scriptJapan: "", scriptOther: "", userCreated: "", userUpdated: "",
};

const TABS = ["Thông tin chính", "PR Material", "Ngôn ngữ kịch bản"];

export default function ContentsPage() {
    const [list, setList] = useState([]);
    const [form, setForm] = useState(EMPTY_FORM);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [activeTab, setActiveTab] = useState(0);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState(null); // { type: 'success'|'error', msg }

    const showToast = (type, msg) => {
        setToast({ type, msg });
        setTimeout(() => setToast(null), 3500);
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await axios.get(API_URL);
            setList(res.data);
        } catch {
            showToast("error", "Không thể tải dữ liệu.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(p => ({ ...p, [name]: value }));
    };

    const handleSubmit = async () => {
        if (!form.originalTitle) {
            showToast("error", "Vui lòng nhập Tên gốc chương trình.");
            return;
        }
        try {
            if (editingId) {
                await axios.put(`${API_URL}/${editingId}`, form);
                showToast("success", "Cập nhật chương trình thành công!");
            } else {
                await axios.post(API_URL, form);
                showToast("success", "Thêm chương trình thành công!");
            }
            resetForm();
            fetchData();
        } catch (err) {
            showToast("error", err.response?.data || "Có lỗi xảy ra.");
        }
    };

    const handleEdit = (item) => {
        setEditingId(item.contentID);
        setForm({
            code: item.code ?? "", originalTitle: item.originalTitle ?? "",
            vietNamTitle: item.vietNamTitle ?? "", originalEpisode: item.originalEpisode ?? "",
            originalDuration: item.originalDuration ?? "", targetID: item.targetID ?? "",
            description: item.description ?? "", prImages: item.prImages ?? "",
            prost: item.prost ?? "", prBehindTheSing: item.prBehindTheSing ?? "",
            prOther: item.prOther ?? "", scriptEnglish: item.scriptEnglish ?? "",
            scriptVietNam: item.scriptVietNam ?? "", scriptChina: item.scriptChina ?? "",
            scriptJapan: item.scriptJapan ?? "", scriptOther: item.scriptOther ?? "",
            userCreated: item.userCreated ?? "", userUpdated: item.userUpdated ?? "",
        });
        setActiveTab(0);
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Xác nhận xoá chương trình này?")) return;
        try {
            await axios.delete(`${API_URL}/${id}`);
            showToast("success", "Xoá thành công!");
            fetchData();
        } catch {
            showToast("error", "Không thể xoá.");
        }
    };

    const resetForm = () => {
        setForm(EMPTY_FORM);
        setEditingId(null);
        setShowForm(false);
        setActiveTab(0);
    };

    const filtered = list.filter(item =>
        (item.originalTitle ?? "").toLowerCase().includes(search.toLowerCase()) ||
        (item.vietNamTitle ?? "").toLowerCase().includes(search.toLowerCase()) ||
        (item.code ?? "").toLowerCase().includes(search.toLowerCase())
    );

    const fmtDate = (dt) => dt ? new Date(dt).toLocaleDateString("vi-VN") : "—";

    return (
        <div className="p-6 bg-slate-50 min-h-screen font-sans relative">
            
            {/* --- TOAST NOTIFICATIONS --- */}
            {toast && (
                <div className={`fixed top-6 right-6 z-[100] px-6 py-3 rounded-xl shadow-lg flex items-center gap-2 font-bold text-sm animate-in slide-in-from-top-4 fade-in duration-300 ${toast.type === "error" ? "bg-rose-100 border border-rose-400 text-rose-800" : "bg-emerald-100 border border-emerald-400 text-emerald-800"}`}>
                    {toast.type === "success" ? <CheckCircle2 size={18} className="text-emerald-600"/> : <XCircle size={18} className="text-rose-600"/>}
                    {toast.msg}
                </div>
            )}

            {/* --- HEADER KHU VỰC --- */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-md">
                        <Clapperboard size={24} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Chương trình phát sóng</h2>
                        <p className="text-sm text-slate-600 font-medium mt-0.5">Quản lý nội dung, kịch bản và PR · <strong>{list.length}</strong> chương trình</p>
                    </div>
                </div>
                <button 
                    onClick={() => { resetForm(); setShowForm(true); }}
                    className="bg-indigo-600 hover:bg-indigo-700 transition-all duration-200 text-white px-5 py-2.5 rounded-xl shadow-md font-bold flex items-center gap-2 max-w-max"
                >
                    <Plus size={20} strokeWidth={2.5} /> Thêm chương trình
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
                        placeholder="Tìm kiếm theo mã CT, tên gốc, tên tiếng Việt..." 
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-medium text-sm shadow-sm"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {/* --- BẢNG HIỂN THỊ DANH SÁCH --- */}
            <div className="bg-white rounded-b-xl shadow-md border border-slate-300 overflow-hidden">
                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="p-12 flex flex-col items-center justify-center text-indigo-600">
                            <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
                            <p className="font-bold text-slate-600">Đang tải dữ liệu...</p>
                        </div>
                    ) : (
                        <table className="w-full text-left whitespace-nowrap min-w-[1400px]">
                            <thead className="bg-slate-100 border-b border-slate-300 text-slate-800 text-xs uppercase tracking-wider font-extrabold">
                                <tr>
                                    <th className="px-5 py-4">Mã CT</th>
                                    <th className="px-5 py-4 w-64">Tên gốc</th>
                                    <th className="px-5 py-4 w-64">Tên tiếng Việt</th>
                                    <th className="px-5 py-4 text-center">Tập gốc</th>
                                    <th className="px-5 py-4 text-center">Thời lượng</th>
                                    <th className="px-5 py-4">Mô tả</th>
                                    <th className="px-5 py-4 text-center">Ngày tạo</th>
                                    <th className="px-5 py-4 text-center">Cập nhật</th>
                                    <th className="px-5 py-4 text-center w-32">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 text-sm">
                                {filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan={9} className="px-6 py-12 text-center text-slate-500">
                                            <FileVideo size={48} className="mx-auto mb-3 opacity-30" />
                                            <p className="font-semibold text-base">Không tìm thấy Chương trình nào.</p>
                                        </td>
                                    </tr>
                                ) : (
                                    filtered.map((item) => (
                                        <tr key={item.contentID} className="hover:bg-indigo-50/60 transition-colors group">
                                            <td className="px-5 py-4">
                                                <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-1 rounded border border-indigo-100">
                                                    {item.code || "—"}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 font-bold text-slate-900 whitespace-normal min-w-[200px]">{item.originalTitle}</td>
                                            <td className="px-5 py-4 font-semibold text-slate-700 whitespace-normal min-w-[200px]">{item.vietNamTitle || "—"}</td>
                                            <td className="px-5 py-4 text-center font-bold text-slate-600">{item.originalEpisode ?? 0}</td>
                                            <td className="px-5 py-4 text-center font-bold text-amber-600">{item.originalDuration ?? 0} ph</td>
                                            <td className="px-5 py-4 text-slate-500 max-w-[200px] truncate" title={item.description}>
                                                {item.description || "—"}
                                            </td>
                                            <td className="px-5 py-4 text-center text-xs font-medium text-slate-500">
                                                <div className="flex flex-col">
                                                    <span>{fmtDate(item.dateCreated)}</span>
                                                    <span className="text-[10px] text-blue-500 font-bold">{item.userCreated}</span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-center text-xs font-medium text-slate-500">
                                                <div className="flex flex-col">
                                                    <span>{fmtDate(item.dateUpdated)}</span>
                                                    <span className="text-[10px] text-emerald-500 font-bold">{item.userUpdated}</span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-center">
                                                <div className="flex items-center justify-center gap-2 opacity-90 group-hover:opacity-100 transition-opacity">
                                                    <button onClick={() => handleEdit(item)} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors border border-transparent hover:border-blue-200" title="Cập nhật">
                                                        <Edit size={16} strokeWidth={2.5}/>
                                                    </button>
                                                    <button onClick={() => handleDelete(item.contentID)} className="p-2 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors border border-transparent hover:border-rose-200" title="Xóa">
                                                        <Trash2 size={16} strokeWidth={2.5}/>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* --- MODAL FORM --- */}
            {showForm && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200 max-h-[90vh] flex flex-col">
                        
                        {/* Modal Header */}
                        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50 shrink-0">
                            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
                                <div className="bg-indigo-600 text-white p-1.5 rounded-lg shadow-sm">
                                    {editingId ? <Edit size={18}/> : <Plus size={18}/>} 
                                </div>
                                {editingId ? "Cập nhật Chương trình" : "Thêm Chương trình mới"}
                            </h3>
                            <button onClick={resetForm} className="text-slate-500 hover:text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg transition-colors">
                                <X size={24} strokeWidth={2.5}/>
                            </button>
                        </div>

                        {/* Custom Tab Navigation */}
                        <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-2 overflow-x-auto hide-scrollbar shrink-0">
                            {TABS.map((t, i) => (
                                <button 
                                    key={i} 
                                    onClick={() => setActiveTab(i)}
                                    className={`px-6 py-3 font-bold text-sm border-b-2 transition-all whitespace-nowrap ${
                                        activeTab === i 
                                        ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-lg' 
                                        : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                                    }`}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>

                        {/* Modal Body / Tab Content */}
                        <div className="p-6 overflow-y-auto bg-white flex-1 min-h-[400px]">
                            
                            {/* TAB 0: Thông tin chính */}
                            {activeTab === 0 && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 animate-in fade-in duration-300">
                                    <div className="space-y-5">
                                        <Field label="Mã chương trình" name="code" value={form.code} onChange={handleChange} placeholder="VD: CKDD" />
                                        <Field label="Tên gốc" required name="originalTitle" value={form.originalTitle} onChange={handleChange} placeholder="Nhập tên gốc..." />
                                        <Field label="Tên tiếng Việt" name="vietNamTitle" value={form.vietNamTitle} onChange={handleChange} placeholder="Nhập tên tiếng Việt..." />
                                        <Field label="Người tạo" name="userCreated" value={form.userCreated} onChange={handleChange} placeholder="Tên người tạo..." />
                                    </div>
                                    <div className="space-y-5">
                                        <Field label="Số tập gốc" name="originalEpisode" value={form.originalEpisode} onChange={handleChange} type="number" placeholder="0" />
                                        <Field label="Thời lượng gốc (phút)" name="originalDuration" value={form.originalDuration} onChange={handleChange} type="number" placeholder="0" />
                                        <Field label="Target ID" name="targetID" value={form.targetID} onChange={handleChange} type="number" placeholder="ID đối tượng..." />
                                        <Field label="Người cập nhật" name="userUpdated" value={form.userUpdated} onChange={handleChange} placeholder="Tên người cập nhật..." />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-bold text-slate-800 mb-1.5">Mô tả nội dung</label>
                                        <textarea 
                                            name="description" 
                                            value={form.description} 
                                            onChange={handleChange}
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all outline-none font-medium text-slate-700 text-sm shadow-sm resize-none" 
                                            placeholder="Nhập mô tả tóm tắt chương trình..." 
                                            rows={4} 
                                        />
                                    </div>
                                </div>
                            )}

                            {/* TAB 1: PR Material */}
                            {activeTab === 1 && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 animate-in fade-in duration-300">
                                    <div className="space-y-5">
                                        <TextAreaField label="PR Images" name="prImages" value={form.prImages} onChange={handleChange} placeholder="Đường dẫn hoặc link thư mục hình ảnh PR..." />
                                        <TextAreaField label="PR OST" name="prost" value={form.prost} onChange={handleChange} placeholder="Đường dẫn nhạc OST..." />
                                    </div>
                                    <div className="space-y-5">
                                        <TextAreaField label="PR Behind The Scenes" name="prBehindTheSing" value={form.prBehindTheSing} onChange={handleChange} placeholder="Ghi chú hậu trường, Video BTS..." />
                                        <TextAreaField label="PR Khác" name="prOther" value={form.prOther} onChange={handleChange} placeholder="Ghi chú PR khác..." />
                                    </div>
                                </div>
                            )}

                            {/* TAB 2: Ngôn ngữ kịch bản */}
                            {activeTab === 2 && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 animate-in fade-in duration-300">
                                    <div className="space-y-5">
                                        <TextAreaField label="Tiếng Anh (English)" name="scriptEnglish" value={form.scriptEnglish} onChange={handleChange} placeholder="Link kịch bản tiếng Anh..." />
                                        <TextAreaField label="Tiếng Việt (Vietnamese)" name="scriptVietNam" value={form.scriptVietNam} onChange={handleChange} placeholder="Link kịch bản tiếng Việt..." />
                                        <TextAreaField label="Ngôn ngữ khác (Other)" name="scriptOther" value={form.scriptOther} onChange={handleChange} placeholder="Link kịch bản ngôn ngữ khác..." />
                                    </div>
                                    <div className="space-y-5">
                                        <TextAreaField label="Tiếng Trung (Chinese)" name="scriptChina" value={form.scriptChina} onChange={handleChange} placeholder="Link kịch bản tiếng Trung..." />
                                        <TextAreaField label="Tiếng Nhật (Japanese)" name="scriptJapan" value={form.scriptJapan} onChange={handleChange} placeholder="Link kịch bản tiếng Nhật..." />
                                    </div>
                                </div>
                            )}

                        </div>

                        {/* Modal Footer */}
                        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center shrink-0 rounded-b-2xl">
                            {/* Nút điều hướng Tab */}
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => setActiveTab(t => Math.max(0, t - 1))}
                                    disabled={activeTab === 0}
                                    className="px-4 py-2 text-sm bg-white border border-slate-300 text-slate-700 font-bold rounded-lg shadow-sm hover:bg-slate-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    ← Quay lại
                                </button>
                                <button 
                                    onClick={() => setActiveTab(t => Math.min(TABS.length - 1, t + 1))}
                                    disabled={activeTab === TABS.length - 1}
                                    className="px-4 py-2 text-sm bg-white border border-slate-300 text-slate-700 font-bold rounded-lg shadow-sm hover:bg-slate-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Tiếp theo →
                                </button>
                            </div>
                            
                            {/* Nút Lưu/Hủy */}
                            <div className="flex gap-3">
                                <button onClick={resetForm} className="px-5 py-2.5 text-sm bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold rounded-lg shadow-sm transition-colors">
                                    Huỷ bỏ
                                </button>
                                <button onClick={handleSubmit} className="px-6 py-2.5 text-sm bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md transition-colors flex items-center gap-2">
                                    {editingId ? <Edit size={16}/> : <Plus size={16}/>}
                                    {editingId ? "Lưu thay đổi" : "Thêm mới"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// ── SUB-COMPONENTS GIAO DIỆN MỚI ──────────────────────────────────────────────
function Field({ label, required, name, value, onChange, type = "text", placeholder }) {
    return (
        <div>
            <label className="block text-sm font-bold text-slate-800 mb-1.5">
                {label} {required && <span className="text-rose-600">*</span>}
            </label>
            <input 
                type={type} 
                name={name} 
                value={value} 
                onChange={onChange} 
                placeholder={placeholder} 
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all outline-none font-medium text-slate-900 text-sm shadow-sm placeholder:font-medium placeholder:text-slate-400" 
            />
        </div>
    );
}

function TextAreaField({ label, name, value, onChange, placeholder }) {
    return (
        <div>
            <label className="block text-sm font-bold text-slate-800 mb-1.5">{label}</label>
            <textarea 
                name={name} 
                value={value} 
                onChange={onChange} 
                placeholder={placeholder} 
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all outline-none font-medium text-slate-700 text-sm shadow-sm resize-none placeholder:text-slate-400" 
                rows={4} 
            />
        </div>
    );
}