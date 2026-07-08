import { useEffect, useState } from "react";
import axios from "axios";
import { Box, Plus, Search, Edit, Trash2, X, CheckCircle2, XCircle, AlertCircle, Info, Hash, User, Factory, Store } from "lucide-react";

const API_URL = "http://localhost:8080/api/products";

const EMPTY_FORM = {
    catID: "",
    code: "",
    name: "",
    description: "",
    status: 1,
    creatorID: "",
    brandName: "",
    productionID: "",
};

export default function ProductPage() {
    const [products, setProducts] = useState([]);
    const [form, setForm] = useState(EMPTY_FORM);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);

    // ─── Fetch danh sách ──────────────────────────────────────────────────────────
    const fetchProducts = async () => {
        setLoading(true);
        try {
            const res = await axios.get(API_URL);
            setProducts(res.data);
        } catch {
            setError("Không thể tải danh sách sản phẩm.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    // ─── Handle input ────────────────────────────────────────────────────────────
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    // ─── Submit (thêm hoặc sửa) ──────────────────────────────────────────────────
    const handleSubmit = async () => {
        setError("");
        setSuccess("");
        if (!form.code || !form.name) {
            setError("Vui lòng nhập Mã sản phẩm và Tên sản phẩm.");
            return;
        }
        try {
            if (editingId) {
                await axios.put(`${API_URL}/${editingId}`, form);
                setSuccess("Cập nhật sản phẩm thành công!");
            } else {
                await axios.post(API_URL, form);
                setSuccess("Thêm sản phẩm thành công!");
            }
            setForm(EMPTY_FORM);
            setEditingId(null);
            setShowForm(false);
            fetchProducts();
            
            // Tự động ẩn thông báo thành công sau 3 giây cho giao diện sạch sẽ
            setTimeout(() => setSuccess(""), 3000);
        } catch (err) {
            setError(err.response?.data || "Có lỗi xảy ra.");
        }
    };

    // ─── Sửa ────────────────────────────────────────────────────────────────────
    const handleEdit = (product) => {
        setEditingId(product.productID);
        setForm({
            catID: product.catID ?? "",
            code: product.code ?? "",
            name: product.name ?? "",
            description: product.description ?? "",
            status: product.status ?? 1,
            creatorID: product.creatorID ?? "",
            brandName: product.brandName ?? "",
            productionID: product.productionID ?? "",
        });
        setError("");
        setSuccess("");
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // ─── Xoá ────────────────────────────────────────────────────────────────────
    const handleDelete = async (id) => {
        if (!window.confirm("Bạn có chắc muốn xoá sản phẩm này?")) return;
        try {
            await axios.delete(`${API_URL}/${id}`);
            setSuccess("Xoá sản phẩm thành công!");
            fetchProducts();
            
            setTimeout(() => setSuccess(""), 3000);
        } catch {
            setError("Không thể xoá sản phẩm.");
        }
    };

    // ─── Huỷ form ────────────────────────────────────────────────────────────────
    const handleCancel = () => {
        setForm(EMPTY_FORM);
        setEditingId(null);
        setError("");
        setSuccess("");
        setShowForm(false);
    };

    // ─── Lọc tìm kiếm ────────────────────────────────────────────────────────────
    const filtered = products.filter(
        (p) =>
            p.name?.toLowerCase().includes(search.toLowerCase()) ||
            p.code?.toLowerCase().includes(search.toLowerCase())
    );

    // ─── UI BẢN PREMIUM ──────────────────────────────────────────────────────────
    return (
        <div className="p-6 bg-slate-50 min-h-screen font-sans relative">
            
            {/* --- ALERTS (Thông báo nổi) --- */}
            {success && (
                <div className="absolute top-6 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-top-4 fade-in duration-300">
                    <div className="bg-emerald-100 border border-emerald-400 text-emerald-800 px-6 py-3 rounded-full shadow-lg flex items-center gap-2 font-bold text-sm">
                        <CheckCircle2 size={18} className="text-emerald-600" />
                        {success}
                    </div>
                </div>
            )}

            {/* --- HEADER KHU VỰC --- */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-md">
                        <Box size={24} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Quản lý Sản phẩm</h2>
                        <p className="text-sm text-slate-600 font-medium mt-0.5">
                            Hệ thống đang có <strong>{products.length}</strong> sản phẩm nội dung
                        </p>
                    </div>
                </div>
                <button
                    className="bg-indigo-600 hover:bg-indigo-700 transition-all duration-200 text-white px-5 py-2.5 rounded-xl shadow-md font-bold flex items-center gap-2 max-w-max"
                    onClick={() => {
                        handleCancel();
                        setShowForm(true);
                    }}
                >
                    <Plus size={20} strokeWidth={2.5} /> Thêm sản phẩm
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
                        placeholder="Tìm kiếm theo mã SP, tên sản phẩm..."
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 text-slate-900 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-medium text-sm shadow-sm"
                        value={search}
                        onChange={(e) => setSearchTerm(e.target.value)}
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
                        <table className="w-full text-left whitespace-nowrap min-w-[1200px]">
                            <thead className="bg-slate-100 border-b border-slate-300 text-slate-800 text-xs uppercase tracking-wider font-extrabold">
                                <tr>
                                    <th className="px-5 py-4 w-16 text-center">ID</th>
                                    <th className="px-5 py-4">Mã SP</th>
                                    <th className="px-5 py-4">Tên sản phẩm</th>
                                    <th className="px-5 py-4 text-center">CatID</th>
                                    <th className="px-5 py-4">Chi nhánh</th>
                                    <th className="px-5 py-4 text-center">NSX ID</th>
                                    <th className="px-5 py-4 text-center">Trạng thái</th>
                                    <th className="px-5 py-4">Ngày tạo</th>
                                    <th className="px-5 py-4">Cập nhật</th>
                                    <th className="px-5 py-4 text-center w-32">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 text-sm">
                                {filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan={10} className="px-6 py-12 text-center text-slate-500">
                                            <Box size={48} className="mx-auto mb-3 opacity-30" />
                                            <p className="font-semibold text-base">Không tìm thấy Sản phẩm nào.</p>
                                        </td>
                                    </tr>
                                ) : (
                                    filtered.map((p) => (
                                        <tr key={p.productID} className="hover:bg-indigo-50/60 transition-colors group">
                                            <td className="px-5 py-4 text-center font-bold text-slate-400">{p.productID}</td>
                                            <td className="px-5 py-4">
                                                <span className="font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-300">
                                                    {p.code}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 font-bold text-indigo-900">{p.name}</td>
                                            <td className="px-5 py-4 text-center font-semibold text-slate-600">
                                                {p.catID || '-'}
                                            </td>
                                            <td className="px-5 py-4 text-slate-700 font-medium">
                                                {p.brandName || <span className="text-slate-400 italic">Không có</span>}
                                            </td>
                                            <td className="px-5 py-4 text-center font-semibold text-slate-600">
                                                {p.productionID || '-'}
                                            </td>
                                            <td className="px-5 py-4 text-center">
                                                <div className="flex justify-center">
                                                    {p.status === 1 ? (
                                                        <span className="flex items-center gap-1 px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold border border-emerald-200">
                                                            <CheckCircle2 size={12} /> Còn dùng
                                                        </span>
                                                    ) : (
                                                        <span className="flex items-center gap-1 px-2.5 py-1 bg-rose-100 text-rose-700 rounded-full text-xs font-bold border border-rose-200">
                                                            <XCircle size={12} /> Hết dùng
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-xs font-medium text-slate-500">
                                                {p.createdTime ? new Date(p.createdTime).toLocaleString("vi-VN") : "—"}
                                            </td>
                                            <td className="px-5 py-4 text-xs font-medium text-slate-500">
                                                {p.modifiedTime ? new Date(p.modifiedTime).toLocaleString("vi-VN") : "—"}
                                            </td>
                                            <td className="px-5 py-4 text-center">
                                                <div className="flex items-center justify-center gap-2 opacity-90 group-hover:opacity-100 transition-opacity">
                                                    <button onClick={() => handleEdit(p)} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors border border-transparent hover:border-blue-200" title="Cập nhật">
                                                        <Edit size={16} strokeWidth={2.5}/>
                                                    </button>
                                                    <button onClick={() => handleDelete(p.productID)} className="p-2 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors border border-transparent hover:border-rose-200" title="Xóa">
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

            {/* --- FORM THÊM / SỬA (Đã chuyển thành MODAL) --- */}
            {showForm && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200 max-h-[90vh] flex flex-col">
                        
                        {/* Modal Header */}
                        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50 shrink-0">
                            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
                                <div className="bg-indigo-600 text-white p-1.5 rounded-lg shadow-sm">
                                    {editingId ? <Edit size={18}/> : <Plus size={18}/>} 
                                </div>
                                {editingId ? "Cập nhật Sản Phẩm" : "Thêm Sản Phẩm Mới"}
                            </h3>
                            <button onClick={handleCancel} className="text-slate-500 hover:text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg transition-colors">
                                <X size={24} strokeWidth={2.5}/>
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 overflow-y-auto bg-slate-50/50">
                            
                            {/* Nơi hiển thị báo lỗi trong Form */}
                            {error && (
                                <div className="mb-5 bg-rose-50 border-l-4 border-rose-500 text-rose-700 px-4 py-3 rounded-r-lg shadow-sm flex items-center gap-3">
                                    <AlertCircle size={20} className="shrink-0"/>
                                    <span className="font-bold text-sm">{error}</span>
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                                {/* --- CỘT TRÁI --- */}
                                <div className="space-y-6">
                                    <FormField
                                        label="Mã sản phẩm"
                                        required
                                        name="code"
                                        value={form.code}
                                        onChange={handleChange}
                                        placeholder="VD: SP001"
                                    />
                                    <FormField
                                        label="Tên sản phẩm"
                                        required
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        placeholder="Nhập tên sản phẩm..."
                                    />
                                    
                                    <div className="bg-white p-4 border border-slate-200 rounded-xl shadow-sm space-y-4">
                                        <h4 className="font-bold text-xs text-slate-500 uppercase tracking-wider flex items-center gap-2 mb-2">
                                            <Hash size={14}/> Mã liên kết hệ thống
                                        </h4>
                                        <FormField
                                            label="Nhóm SP (CatID)"
                                            name="catID"
                                            value={form.catID}
                                            onChange={handleChange}
                                            type="number"
                                            placeholder="Nhập ID nhóm..."
                                        />
                                        <FormField
                                            label="Nhà sản xuất (ProductionID)"
                                            name="productionID"
                                            value={form.productionID}
                                            onChange={handleChange}
                                            type="number"
                                            placeholder="Nhập ID NSX..."
                                        />
                                    </div>
                                </div>

                                {/* --- CỘT PHẢI --- */}
                                <div className="space-y-6">
                                    <FormField
                                        label="Chi nhánh (BrandName)"
                                        name="brandName"
                                        value={form.brandName}
                                        onChange={handleChange}
                                        placeholder="Tên chi nhánh quản lý..."
                                    />
                                    
                                    <div className="grid grid-cols-2 gap-4">
                                        <FormField
                                            label="Người tạo (CreatorID)"
                                            name="creatorID"
                                            value={form.creatorID}
                                            onChange={handleChange}
                                            type="number"
                                            placeholder="ID User..."
                                        />
                                        <div>
                                            <label className="block text-sm font-bold text-slate-800 mb-1.5">Trạng thái</label>
                                            <select
                                                name="status"
                                                value={form.status}
                                                onChange={handleChange}
                                                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-bold text-slate-900 text-sm shadow-sm cursor-pointer"
                                            >
                                                <option value={1}>✅ Còn sử dụng</option>
                                                <option value={0}>❌ Hết sử dụng</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-slate-800 mb-1.5">Mô tả sản phẩm</label>
                                        <textarea
                                            name="description"
                                            value={form.description}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-medium text-slate-700 text-sm shadow-sm resize-none"
                                            placeholder="Nhập thông tin chi tiết về sản phẩm..."
                                            rows={4}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="px-6 py-4 bg-white border-t border-slate-200 flex justify-end gap-3 shrink-0 rounded-b-2xl">
                            <button onClick={handleCancel} className="px-5 py-2.5 text-sm bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold rounded-lg shadow-sm transition-colors">
                                Huỷ bỏ
                            </button>
                            <button onClick={handleSubmit} className="px-6 py-2.5 text-sm bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md transition-colors flex items-center gap-2">
                                {editingId ? "Cập nhật Sản Phẩm" : "Thêm Sản Phẩm Mới"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// ─── Sub-component: FormField Đã Được Nâng Cấp Tailwind ──────────────────────
function FormField({ label, name, value, onChange, type = "text", placeholder, required }) {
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
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none font-bold text-slate-900 text-sm shadow-sm placeholder:font-medium placeholder:text-slate-400"
            />
        </div>
    );
}