import { useEffect, useState } from "react";
import axios from "axios";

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
    window.scrollTo({ top: 0, behavior: "smooth" });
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
    <div style={s.page}>
      {/* Toast */}
      {toast && (
        <div style={{ ...s.toast, ...(toast.type === "error" ? s.toastError : s.toastSuccess) }}>
          {toast.type === "success" ? "✓ " : "✕ "}{toast.msg}
        </div>
      )}

      <div style={s.wrap}>
        {/* ── HEADER ── */}
        <div style={s.pageHeader}>
          <div>
            <h1 style={s.pageTitle}>Chương trình phát sóng</h1>
            <p style={s.pageSub}>Quản lý danh sách nội dung chương trình · {list.length} chương trình</p>
          </div>
          <button style={s.btnAdd} onClick={() => { resetForm(); setShowForm(true); }}>
            + Thêm chương trình
          </button>
        </div>

        {/* ── FORM ── */}
        {showForm && (
          <div style={s.formCard}>
            <div style={s.formHead}>
              <h2 style={s.formTitle}>
                {editingId ? "✏️ Cập nhật chương trình" : "➕ Thêm chương trình mới"}
              </h2>
              <button style={s.closeBtn} onClick={resetForm}>✕</button>
            </div>

            {/* Tabs */}
            <div style={s.tabBar}>
              {TABS.map((t, i) => (
                <button key={i} style={{ ...s.tabBtn, ...(activeTab === i ? s.tabActive : {}) }}
                  onClick={() => setActiveTab(i)}>{t}</button>
              ))}
            </div>

            {/* Tab 0: Thông tin chính */}
            {activeTab === 0 && (
              <div style={s.grid2}>
                <div style={s.col}>
                  <Field label="Mã chương trình" name="code" value={form.code} onChange={handleChange} placeholder="VD: CKDD" />
                  <Field label="Tên gốc *" name="originalTitle" value={form.originalTitle} onChange={handleChange} placeholder="Nhập tên gốc" />
                  <Field label="Tên tiếng Việt" name="vietNamTitle" value={form.vietNamTitle} onChange={handleChange} placeholder="Nhập tên tiếng Việt" />
                  <Field label="Người tạo" name="userCreated" value={form.userCreated} onChange={handleChange} placeholder="Tên người tạo" />
                </div>
                <div style={s.col}>
                  <Field label="Số tập gốc" name="originalEpisode" value={form.originalEpisode} onChange={handleChange} type="number" placeholder="0" />
                  <Field label="Thời lượng gốc (phút)" name="originalDuration" value={form.originalDuration} onChange={handleChange} type="number" placeholder="0" />
                  <Field label="Target ID" name="targetID" value={form.targetID} onChange={handleChange} type="number" placeholder="ID đối tượng" />
                  <Field label="Người cập nhật" name="userUpdated" value={form.userUpdated} onChange={handleChange} placeholder="Tên người cập nhật" />
                </div>
                {/* Description full width */}
                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={s.label}>Mô tả</label>
                  <textarea name="description" value={form.description} onChange={handleChange}
                    style={s.textarea} placeholder="Nhập mô tả chương trình..." rows={3} />
                </div>
              </div>
            )}

            {/* Tab 1: PR Material */}
            {activeTab === 1 && (
              <div style={s.grid2}>
                <div style={s.col}>
                  <TextAreaField label="PR Images" name="prImages" value={form.prImages} onChange={handleChange} placeholder="Đường dẫn hình ảnh PR..." />
                  <TextAreaField label="PR OST" name="prost" value={form.prost} onChange={handleChange} placeholder="Đường dẫn nhạc OST..." />
                </div>
                <div style={s.col}>
                  <TextAreaField label="PR Behind The Scenes" name="prBehindTheSing" value={form.prBehindTheSing} onChange={handleChange} placeholder="Nội dung hậu trường..." />
                  <TextAreaField label="PR Khác" name="prOther" value={form.prOther} onChange={handleChange} placeholder="Nội dung PR khác..." />
                </div>
              </div>
            )}

            {/* Tab 2: Ngôn ngữ kịch bản */}
            {activeTab === 2 && (
              <div style={s.grid2}>
                <div style={s.col}>
                  <TextAreaField label="🇬🇧 Tiếng Anh" name="scriptEnglish" value={form.scriptEnglish} onChange={handleChange} placeholder="Script tiếng Anh..." />
                  <TextAreaField label="🇻🇳 Tiếng Việt" name="scriptVietNam" value={form.scriptVietNam} onChange={handleChange} placeholder="Script tiếng Việt..." />
                  <TextAreaField label="🌐 Ngôn ngữ khác" name="scriptOther" value={form.scriptOther} onChange={handleChange} placeholder="Script ngôn ngữ khác..." />
                </div>
                <div style={s.col}>
                  <TextAreaField label="🇨🇳 Tiếng Trung" name="scriptChina" value={form.scriptChina} onChange={handleChange} placeholder="Script tiếng Trung..." />
                  <TextAreaField label="🇯🇵 Tiếng Nhật" name="scriptJapan" value={form.scriptJapan} onChange={handleChange} placeholder="Script tiếng Nhật..." />
                </div>
              </div>
            )}

            {/* Tab nav + actions */}
            <div style={s.formFooter}>
              <div style={{ display: "flex", gap: 8 }}>
                {activeTab > 0 && (
                  <button style={s.btnOutline} onClick={() => setActiveTab(t => t - 1)}>← Trước</button>
                )}
                {activeTab < TABS.length - 1 && (
                  <button style={s.btnOutline} onClick={() => setActiveTab(t => t + 1)}>Tiếp →</button>
                )}
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button style={s.btnGhost} onClick={resetForm}>Huỷ</button>
                <button style={s.btnSave} onClick={handleSubmit}>
                  {editingId ? "💾 Lưu thay đổi" : "➕ Thêm mới"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── TABLE ── */}
        <div style={s.tableCard}>
          {/* Toolbar */}
          <div style={s.toolbar}>
            <div style={s.toolbarLeft}>
              <span style={s.tableLabel}>Danh sách Chương trình</span>
              <span style={s.badge}>{filtered.length}</span>
            </div>
            <input style={s.search} placeholder="🔍  Tìm theo tên hoặc mã..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>

          {loading ? (
            <div style={s.loadingRow}>Đang tải dữ liệu...</div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={s.table}>
                <thead>
                  <tr>
                    {["Mã CT", "Tên gốc", "Tên tiếng Việt", "Tập gốc", "Thời lượng (ph)", "Mô tả", "Ngày tạo", "Ngày cập nhật", "Người tạo", "Người cập nhật", ""].map((h, i) => (
                      <th key={i} style={s.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={11} style={s.emptyCell}>Không có dữ liệu</td></tr>
                  ) : filtered.map((item, idx) => (
                    <tr key={item.contentID}
                      style={{ backgroundColor: idx % 2 === 0 ? "#fff" : "#f8fafc" }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = "#eff6ff"}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = idx % 2 === 0 ? "#fff" : "#f8fafc"}>
                      <td style={{ ...s.td, ...s.tdCode }}>{item.code || "—"}</td>
                      <td style={{ ...s.td, fontWeight: 500, maxWidth: 220 }}>{item.originalTitle}</td>
                      <td style={{ ...s.td, maxWidth: 220 }}>{item.vietNamTitle || "—"}</td>
                      <td style={s.tdNum}>{item.originalEpisode ?? 0}</td>
                      <td style={s.tdNum}>{item.originalDuration ?? 0}</td>
                      <td style={{ ...s.td, maxWidth: 180, color: "#64748b" }}>
                        {item.description ? (item.description.length > 60 ? item.description.slice(0, 60) + "..." : item.description) : "—"}
                      </td>
                      <td style={s.tdDate}>{fmtDate(item.dateCreated)}</td>
                      <td style={s.tdDate}>{fmtDate(item.dateUpdated)}</td>
                      <td style={s.tdUser}>{item.userCreated || "—"}</td>
                      <td style={s.tdUser}>{item.userUpdated || "—"}</td>
                      <td style={s.tdAction}>
                        <button style={s.btnEdit} onClick={() => handleEdit(item)}>Sửa</button>
                        <button style={s.btnDel} onClick={() => handleDelete(item.contentID)}>Xoá</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────
function Field({ label, name, value, onChange, type = "text", placeholder }) {
  return (
    <div style={s.fieldWrap}>
      <label style={s.label}>{label}</label>
      <input type={type} name={name} value={value} onChange={onChange}
        placeholder={placeholder} style={s.input} />
    </div>
  );
}
function TextAreaField({ label, name, value, onChange, placeholder }) {
  return (
    <div style={s.fieldWrap}>
      <label style={s.label}>{label}</label>
      <textarea name={name} value={value} onChange={onChange}
        placeholder={placeholder} style={s.textarea} rows={4} />
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = {
  page: { minHeight: "100vh", backgroundColor: "#f0f4f8", padding: "28px 20px", fontFamily: "'Segoe UI', sans-serif" },
  wrap: { maxWidth: 1400, margin: "0 auto" },

  // Toast
  toast: { position: "fixed", top: 20, right: 24, zIndex: 9999, padding: "12px 20px", borderRadius: 8, fontSize: 14, fontWeight: 600, boxShadow: "0 4px 12px rgba(0,0,0,.15)", animation: "fadeIn .2s" },
  toastSuccess: { backgroundColor: "#dcfce7", color: "#15803d", border: "1px solid #86efac" },
  toastError: { backgroundColor: "#fee2e2", color: "#dc2626", border: "1px solid #fca5a5" },

  // Header
  pageHeader: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 },
  pageTitle: { fontSize: 24, fontWeight: 800, color: "#0f172a", margin: 0, letterSpacing: -0.5 },
  pageSub: { fontSize: 13, color: "#64748b", marginTop: 4 },
  btnAdd: { padding: "10px 20px", backgroundColor: "#1d4ed8", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" },

  // Form card
  formCard: { backgroundColor: "#fff", borderRadius: 14, padding: 28, marginBottom: 24, boxShadow: "0 2px 12px rgba(0,0,0,.08)", border: "1px solid #e2e8f0" },
  formHead: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  formTitle: { fontSize: 17, fontWeight: 700, color: "#1e293b", margin: 0 },
  closeBtn: { background: "none", border: "none", fontSize: 18, cursor: "pointer", color: "#94a3b8", padding: "4px 8px" },

  // Tabs
  tabBar: { display: "flex", gap: 4, marginBottom: 24, borderBottom: "2px solid #e2e8f0", paddingBottom: 0 },
  tabBtn: { padding: "8px 18px", border: "none", background: "none", fontSize: 13, fontWeight: 600, color: "#64748b", cursor: "pointer", borderBottom: "2px solid transparent", marginBottom: -2, borderRadius: "6px 6px 0 0" },
  tabActive: { color: "#1d4ed8", borderBottomColor: "#1d4ed8", backgroundColor: "#eff6ff" },

  // Grid
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 28px" },
  col: { display: "flex", flexDirection: "column", gap: 14 },
  fieldWrap: { display: "flex", flexDirection: "column", gap: 5 },
  label: { fontSize: 12, fontWeight: 700, color: "#374151", textTransform: "uppercase", letterSpacing: 0.4 },
  input: { padding: "9px 12px", border: "1.5px solid #e2e8f0", borderRadius: 8, fontSize: 14, color: "#1e293b", outline: "none", transition: "border-color .2s", backgroundColor: "#fafafa" },
  textarea: { padding: "9px 12px", border: "1.5px solid #e2e8f0", borderRadius: 8, fontSize: 14, color: "#1e293b", resize: "vertical", fontFamily: "inherit", backgroundColor: "#fafafa" },

  // Form footer
  formFooter: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 24, paddingTop: 20, borderTop: "1px solid #f1f5f9" },
  btnOutline: { padding: "9px 18px", border: "1.5px solid #cbd5e1", borderRadius: 8, background: "#fff", color: "#475569", fontSize: 13, fontWeight: 600, cursor: "pointer" },
  btnGhost: { padding: "9px 18px", border: "none", borderRadius: 8, background: "#f1f5f9", color: "#64748b", fontSize: 13, fontWeight: 600, cursor: "pointer" },
  btnSave: { padding: "9px 22px", backgroundColor: "#1d4ed8", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: "pointer" },

  // Table card
  tableCard: { backgroundColor: "#fff", borderRadius: 14, boxShadow: "0 2px 12px rgba(0,0,0,.08)", border: "1px solid #e2e8f0", overflow: "hidden" },
  toolbar: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 24px", borderBottom: "1px solid #f1f5f9" },
  toolbarLeft: { display: "flex", alignItems: "center", gap: 10 },
  tableLabel: { fontSize: 15, fontWeight: 700, color: "#1e293b" },
  badge: { backgroundColor: "#dbeafe", color: "#1d4ed8", fontSize: 12, fontWeight: 700, padding: "2px 10px", borderRadius: 20 },
  search: { padding: "8px 14px", border: "1.5px solid #e2e8f0", borderRadius: 8, fontSize: 13, width: 280, outline: "none", color: "#374151" },

  // Table
  table: { width: "100%", borderCollapse: "collapse", fontSize: 13 },
  th: { padding: "11px 14px", textAlign: "left", fontSize: 11, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 0.5, borderBottom: "2px solid #f1f5f9", backgroundColor: "#fafafa", whiteSpace: "nowrap" },
  td: { padding: "11px 14px", color: "#1e293b", borderBottom: "1px solid #f8fafc", verticalAlign: "middle" },
  tdCode: { fontFamily: "monospace", fontWeight: 700, color: "#1d4ed8", backgroundColor: "#eff6ff", borderRadius: 4, fontSize: 13 },
  tdNum: { padding: "11px 14px", textAlign: "center", color: "#374151", borderBottom: "1px solid #f8fafc", fontWeight: 600 },
  tdDate: { padding: "11px 14px", color: "#64748b", fontSize: 12, whiteSpace: "nowrap", borderBottom: "1px solid #f8fafc" },
  tdUser: { padding: "11px 14px", color: "#374151", fontWeight: 500, borderBottom: "1px solid #f8fafc", whiteSpace: "nowrap" },
  tdAction: { padding: "11px 14px", borderBottom: "1px solid #f8fafc", whiteSpace: "nowrap" },
  emptyCell: { textAlign: "center", padding: 48, color: "#94a3b8", fontSize: 14 },
  loadingRow: { textAlign: "center", padding: 48, color: "#94a3b8" },

  // Action buttons
  btnEdit: { padding: "5px 12px", backgroundColor: "#fef3c7", color: "#92400e", border: "1px solid #fde68a", borderRadius: 6, fontSize: 12, fontWeight: 700, cursor: "pointer", marginRight: 6 },
  btnDel: { padding: "5px 12px", backgroundColor: "#fee2e2", color: "#dc2626", border: "1px solid #fca5a5", borderRadius: 6, fontSize: 12, fontWeight: 700, cursor: "pointer" },
};