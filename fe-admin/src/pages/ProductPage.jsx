import { useEffect, useState } from "react";
import axios from "axios";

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

  // ─── UI ──────────────────────────────────────────────────────────────────────
  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>Quản lý Sản phẩm</h1>
            <p style={styles.subtitle}>
              Tổng số: <strong>{products.length}</strong> sản phẩm
            </p>
          </div>
          <button
            style={styles.btnPrimary}
            onClick={() => {
              handleCancel();
              setShowForm(true);
            }}
          >
            + Thêm sản phẩm
          </button>
        </div>

        {/* Alert messages */}
        {error && <div style={styles.alertError}>{error}</div>}
        {success && <div style={styles.alertSuccess}>{success}</div>}

        {/* ─── FORM THÊM / SỬA ─── */}
        {showForm && (
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>
              {editingId ? "✏️ Cập nhật sản phẩm" : "➕ Thêm sản phẩm mới"}
            </h2>

            {/* Lưới 2 cột */}
            <div style={styles.grid2}>
              {/* Cột 1 */}
              <div style={styles.col}>
                <FormField
                  label="Mã sản phẩm *"
                  name="code"
                  value={form.code}
                  onChange={handleChange}
                  placeholder="VD: SP001"
                />
                <FormField
                  label="Tên sản phẩm *"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Nhập tên sản phẩm"
                />
                <FormField
                  label="Nhóm SP (CatID)"
                  name="catID"
                  value={form.catID}
                  onChange={handleChange}
                  type="number"
                  placeholder="ID nhóm sản phẩm"
                />
                <FormField
                  label="Nhà sản xuất (ProductionID)"
                  name="productionID"
                  value={form.productionID}
                  onChange={handleChange}
                  type="number"
                  placeholder="ID nhà sản xuất"
                />
              </div>

              {/* Cột 2 */}
              <div style={styles.col}>
                <FormField
                  label="Chi nhánh (BrandName)"
                  name="brandName"
                  value={form.brandName}
                  onChange={handleChange}
                  placeholder="Tên chi nhánh"
                />
                <FormField
                  label="Người tạo (CreatorID)"
                  name="creatorID"
                  value={form.creatorID}
                  onChange={handleChange}
                  type="number"
                  placeholder="ID người tạo"
                />
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Trạng thái</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    style={styles.select}
                  >
                    <option value={1}>✅ Còn sử dụng</option>
                    <option value={0}>❌ Hết sử dụng</option>
                  </select>
                </div>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Mô tả</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    style={styles.textarea}
                    placeholder="Nhập mô tả sản phẩm..."
                    rows={3}
                  />
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div style={styles.formActions}>
              <button style={styles.btnPrimary} onClick={handleSubmit}>
                {editingId ? "💾 Cập nhật" : "➕ Thêm mới"}
              </button>
              <button style={styles.btnSecondary} onClick={handleCancel}>
                Huỷ
              </button>
            </div>
          </div>
        )}

        {/* ─── BẢNG DANH SÁCH ─── */}
        <div style={styles.card}>
          <div style={styles.tableHeader}>
            <h2 style={styles.cardTitle}>📋 Danh sách sản phẩm</h2>
            <input
              style={styles.searchInput}
              placeholder="🔍 Tìm theo tên hoặc mã..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <p style={styles.loading}>Đang tải dữ liệu...</p>
          ) : (
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr style={styles.theadRow}>
                    <th style={styles.th}>ID</th>
                    <th style={styles.th}>Mã SP</th>
                    <th style={styles.th}>Tên sản phẩm</th>
                    <th style={styles.th}>CatID</th>
                    <th style={styles.th}>Chi nhánh</th>
                    <th style={styles.th}>ProductionID</th>
                    <th style={styles.th}>Trạng thái</th>
                    <th style={styles.th}>Ngày tạo</th>
                    <th style={styles.th}>Ngày cập nhật</th>
                    <th style={styles.th}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={10} style={styles.emptyRow}>
                        Không có dữ liệu
                      </td>
                    </tr>
                  ) : (
                    filtered.map((p, idx) => (
                      <tr
                        key={p.productID}
                        style={{
                          ...styles.tbodyRow,
                          backgroundColor: idx % 2 === 0 ? "#fff" : "#f9fafb",
                        }}
                      >
                        <td style={styles.td}>{p.productID}</td>
                        <td style={{ ...styles.td, fontWeight: 600 }}>{p.code}</td>
                        <td style={styles.td}>{p.name}</td>
                        <td style={styles.tdCenter}>{p.catID}</td>
                        <td style={styles.td}>{p.brandName}</td>
                        <td style={styles.tdCenter}>{p.productionID}</td>
                        <td style={styles.tdCenter}>
                          <span
                            style={
                              p.status === 1 ? styles.badgeActive : styles.badgeInactive
                            }
                          >
                            {p.status === 1 ? "Còn dùng" : "Hết dùng"}
                          </span>
                        </td>
                        <td style={styles.tdSmall}>
                          {p.createdTime
                            ? new Date(p.createdTime).toLocaleString("vi-VN")
                            : "—"}
                        </td>
                        <td style={styles.tdSmall}>
                          {p.modifiedTime
                            ? new Date(p.modifiedTime).toLocaleString("vi-VN")
                            : "—"}
                        </td>
                        <td style={styles.tdCenter}>
                          <button
                            style={styles.btnEdit}
                            onClick={() => handleEdit(p)}
                          >
                            Sửa
                          </button>
                          <button
                            style={styles.btnDelete}
                            onClick={() => handleDelete(p.productID)}
                          >
                            Xoá
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Sub-component: FormField ────────────────────────────────────────────────
function FormField({ label, name, value, onChange, type = "text", placeholder }) {
  return (
    <div style={styles.fieldGroup}>
      <label style={styles.label}>{label}</label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={styles.input}
      />
    </div>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#f1f5f9",
    padding: "24px 16px",
    fontFamily: "'Segoe UI', sans-serif",
  },
  container: { maxWidth: 1280, margin: "0 auto" },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  title: { fontSize: 26, fontWeight: 700, color: "#1e293b", margin: 0 },
  subtitle: { fontSize: 14, color: "#64748b", marginTop: 4 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 24,
    marginBottom: 24,
    boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
  },
  cardTitle: { fontSize: 17, fontWeight: 700, color: "#1e293b", margin: "0 0 20px 0" },
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 32px" },
  col: { display: "flex", flexDirection: "column", gap: 14 },
  fieldGroup: { display: "flex", flexDirection: "column", gap: 5 },
  label: { fontSize: 13, fontWeight: 600, color: "#374151" },
  input: {
    padding: "9px 12px",
    border: "1px solid #d1d5db",
    borderRadius: 8,
    fontSize: 14,
    color: "#1e293b",
    outline: "none",
    transition: "border-color .2s",
  },
  select: {
    padding: "9px 12px",
    border: "1px solid #d1d5db",
    borderRadius: 8,
    fontSize: 14,
    color: "#1e293b",
    backgroundColor: "#fff",
  },
  textarea: {
    padding: "9px 12px",
    border: "1px solid #d1d5db",
    borderRadius: 8,
    fontSize: 14,
    color: "#1e293b",
    resize: "vertical",
    fontFamily: "inherit",
  },
  formActions: { display: "flex", gap: 12, marginTop: 24 },
  btnPrimary: {
    padding: "10px 22px",
    backgroundColor: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
  },
  btnSecondary: {
    padding: "10px 22px",
    backgroundColor: "#e5e7eb",
    color: "#374151",
    border: "none",
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
  },
  tableHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  searchInput: {
    padding: "8px 14px",
    border: "1px solid #d1d5db",
    borderRadius: 8,
    fontSize: 14,
    width: 260,
    outline: "none",
  },
  tableWrapper: { overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 14 },
  theadRow: { backgroundColor: "#f8fafc" },
  th: {
    padding: "11px 12px",
    textAlign: "left",
    fontWeight: 700,
    color: "#374151",
    borderBottom: "2px solid #e5e7eb",
    whiteSpace: "nowrap",
  },
  tbodyRow: { transition: "background .15s" },
  td: { padding: "10px 12px", color: "#374151", borderBottom: "1px solid #f1f5f9" },
  tdCenter: {
    padding: "10px 12px",
    color: "#374151",
    borderBottom: "1px solid #f1f5f9",
    textAlign: "center",
  },
  tdSmall: {
    padding: "10px 12px",
    color: "#94a3b8",
    borderBottom: "1px solid #f1f5f9",
    fontSize: 12,
    whiteSpace: "nowrap",
  },
  emptyRow: { textAlign: "center", padding: 32, color: "#94a3b8" },
  badgeActive: {
    backgroundColor: "#dcfce7",
    color: "#16a34a",
    padding: "3px 10px",
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 600,
  },
  badgeInactive: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    padding: "3px 10px",
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 600,
  },
  btnEdit: {
    padding: "5px 12px",
    backgroundColor: "#fef9c3",
    color: "#854d0e",
    border: "1px solid #fde68a",
    borderRadius: 6,
    fontSize: 13,
    cursor: "pointer",
    marginRight: 6,
    fontWeight: 600,
  },
  btnDelete: {
    padding: "5px 12px",
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    border: "1px solid #fca5a5",
    borderRadius: 6,
    fontSize: 13,
    cursor: "pointer",
    fontWeight: 600,
  },
  alertError: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    padding: "12px 16px",
    borderRadius: 8,
    marginBottom: 16,
    fontSize: 14,
    border: "1px solid #fca5a5",
  },
  alertSuccess: {
    backgroundColor: "#dcfce7",
    color: "#16a34a",
    padding: "12px 16px",
    borderRadius: 8,
    marginBottom: 16,
    fontSize: 14,
    border: "1px solid #86efac",
  },
  loading: { textAlign: "center", color: "#94a3b8", padding: 32 },
};