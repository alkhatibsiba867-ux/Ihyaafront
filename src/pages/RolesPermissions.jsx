import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { rolesAPI, permissionsAPI } from "../api";

export default function RolesPermissions() {
  const { currentUser, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("roles");
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: "", description: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ✅ useEffect قبل أي return مشروط
  useEffect(() => {
    if (currentUser && isAdmin()) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [currentUser]);

  // ✅ early return بعد كل الـ hooks
  if (!currentUser || !isAdmin()) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div style={{ fontSize: 48, marginBottom: 16 }}>🔒</div>
          <p>هذه الصفحة للمديرين فقط</p>
          <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => navigate("/")}>العودة للرئيسية</button>
        </div>
      </div>
    );
  }

  const fetchData = async () => {
    setLoading(true);
    try {
      const [rolesRes, permsRes] = await Promise.all([
        rolesAPI.getAll(),
        permissionsAPI.getAll(),
      ]);
      setRoles(Array.isArray(rolesRes?.data) ? rolesRes.data : rolesRes?.data?.data ?? []);
      setPermissions(Array.isArray(permsRes?.data) ? permsRes.data : permsRes?.data?.data ?? []);
    } catch (e) {
      setError("تعذر تحميل البيانات: " + e.message);
    }
    setLoading(false);
  };

  const currentList = tab === "roles" ? roles : permissions;
  const currentAPI = tab === "roles" ? rolesAPI : permissionsAPI;

  const openCreate = () => {
    setEditItem(null);
    setForm({ name: "", description: "" });
    setShowForm(true);
    setError("");
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({ name: item.name ?? "", description: item.description ?? "" });
    setShowForm(true);
    setError("");
  };

  const handleSubmit = async () => {
    if (!form.name) { setError("الاسم مطلوب"); return; }
    try {
      if (editItem) {
        await currentAPI.update(editItem.id, form);
      } else {
        await currentAPI.create(form);
      }
      setSuccess(editItem ? "تم التعديل ✅" : "تم الإضافة ✅");
      setShowForm(false);
      fetchData();
    } catch (e) {
      setError(e.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("هل أنت متأكد من الحذف؟")) return;
    try {
      await currentAPI.delete(id);
      setSuccess("تم الحذف ✅");
      fetchData();
    } catch (e) {
      setError(e.message);
    }
  };

  const tabStyle = (active) => ({
    padding: "10px 28px", borderRadius: "10px 10px 0 0", border: "none",
    background: active ? "white" : "transparent",
    color: active ? "#4a6010" : "#7a8a50",
    fontFamily: "'Tajawal',sans-serif", fontSize: 15, fontWeight: active ? 700 : 500,
    cursor: "pointer", borderBottom: active ? "3px solid #556B2F" : "3px solid transparent",
  });

  return (
    <div className="page-container">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <h1 className="page-title" style={{ margin: 0 }}>⚙️ الأدوار والصلاحيات</h1>
        <button className="btn-primary" onClick={openCreate}>+ إضافة</button>
      </div>

      {error && <div style={{ marginBottom: 16, padding: "10px 16px", background: "#fee8e8", borderRadius: 10, color: "#c03030" }}>{error}</div>}
      {success && <div style={{ marginBottom: 16, padding: "10px 16px", background: "#e8f0d0", borderRadius: 10, color: "#4a6010" }}>{success}</div>}

      <div style={{ display: "flex", borderBottom: "2px solid #e0e8c0", marginBottom: 24 }}>
        <button style={tabStyle(tab === "roles")} onClick={() => { setTab("roles"); setShowForm(false); }}>🎭 الأدوار ({roles.length})</button>
        <button style={tabStyle(tab === "permissions")} onClick={() => { setTab("permissions"); setShowForm(false); }}>🔑 الصلاحيات ({permissions.length})</button>
      </div>

      {showForm && (
        <div style={{ background: "rgba(255,255,255,0.95)", borderRadius: 16, padding: 24, marginBottom: 24, boxShadow: "0 4px 20px rgba(74,96,16,0.13)" }}>
          <h3 style={{ margin: "0 0 18px", color: "#2d3a10" }}>
            {editItem ? `تعديل ${tab === "roles" ? "الدور" : "الصلاحية"}` : `إضافة ${tab === "roles" ? "دور" : "صلاحية"} جديد`}
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "#4a6010", fontWeight: 600 }}>الاسم *</label>
              <input className="form-input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="مثال: Editor" />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "#4a6010", fontWeight: 600 }}>الوصف</label>
              <input className="form-input" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="وصف مختصر" />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <button className="btn-primary" onClick={handleSubmit}>{editItem ? "💾 حفظ" : "➕ إضافة"}</button>
            <button onClick={() => setShowForm(false)} style={{ padding: "8px 18px", borderRadius: 8, border: "1.5px solid #ccc", background: "transparent", cursor: "pointer", fontFamily: "'Tajawal',sans-serif" }}>إلغاء</button>
          </div>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: "center", padding: 40, color: "#7a8a50" }}>جاري التحميل...</div>
      ) : currentList.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: 48, marginBottom: 16 }}>{tab === "roles" ? "🎭" : "🔑"}</div>
          <p>لا يوجد {tab === "roles" ? "أدوار" : "صلاحيات"} مسجلة</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
          {currentList.map(item => (
            <div key={item.id} style={{
              background: "rgba(255,255,255,0.9)", borderRadius: 14, padding: 20,
              boxShadow: "0 2px 12px rgba(74,96,16,0.10)", border: "1px solid rgba(74,96,16,0.08)",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <span style={{ fontSize: 24 }}>{tab === "roles" ? "🎭" : "🔑"}</span>
                <div>
                  <div style={{ fontWeight: 700, color: "#2d3a10" }}>{item.name}</div>
                  <div style={{ fontSize: 11, color: "#a09070" }}>#{item.id}</div>
                </div>
              </div>
              {item.description && <p style={{ fontSize: 13, color: "#7a8a50", margin: "0 0 12px", lineHeight: 1.6 }}>{item.description}</p>}
              {tab === "roles" && item.permissions?.length > 0 && (
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 12, color: "#4a6010", fontWeight: 600, marginBottom: 6 }}>الصلاحيات:</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                    {item.permissions.map(p => (
                      <span key={p.id} style={{ background: "#e8f0d0", color: "#4a6010", borderRadius: 6, padding: "2px 8px", fontSize: 11 }}>{p.name}</span>
                    ))}
                  </div>
                </div>
              )}
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => openEdit(item)} style={{ flex: 1, padding: "7px", borderRadius: 8, border: "none", background: "#e8f0d0", color: "#4a6010", cursor: "pointer", fontFamily: "'Tajawal',sans-serif", fontWeight: 600, fontSize: 13 }}>✏️ تعديل</button>
                <button onClick={() => handleDelete(item.id)} className="btn-danger" style={{ flex: 1, padding: "7px", fontSize: 13 }}>🗑️ حذف</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
