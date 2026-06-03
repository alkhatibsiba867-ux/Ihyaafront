import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { hallsAPI } from "../api";

export default function Halls() {
  const { isAdmin } = useAuth();
  const [halls, setHalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  // Laravel StoreHallRequest: name(req, unique), Location_description(req)
  // Laravel HallResource returns: id, hall_name(=name), description(=Location_description), total_booths, total_events
  const [form, setForm] = useState({
    name: "",
    Location_description: "",  // case-sensitive! matches Laravel migration field
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const canManage = isAdmin && isAdmin();

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await hallsAPI.getAll();
      // HallController returns collection directly (no pagination wrapper)
      const raw = res?.data ?? res ?? [];
      setHalls(Array.isArray(raw) ? raw : []);
    } catch (e) {
      setError("تعذر تحميل القاعات: " + e.message);
    }
    setLoading(false);
  };

  const openCreate = () => {
    setEditItem(null);
    setForm({ name: "", Location_description: "" });
    setShowForm(true);
    setError("");
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      name: item.hall_name ?? item.name ?? "",
      // HallResource returns description = Location_description
      Location_description: item.description ?? item.Location_description ?? "",
    });
    setShowForm(true);
    setError("");
  };

  const handleSubmit = async () => {
    if (!form.name) { setError("اسم القاعة مطلوب"); return; }
    if (!form.Location_description) { setError("وصف القاعة مطلوب"); return; }
    try {
      if (editItem) {
        await hallsAPI.update(editItem.id, form);
      } else {
        await hallsAPI.create(form);
      }
      setSuccess(editItem ? "تم تعديل القاعة ✅" : "تم إضافة القاعة ✅");
      setShowForm(false);
      fetchData();
    } catch (e) {
      setError(e.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("هل أنت متأكد من الحذف؟")) return;
    try {
      await hallsAPI.delete(id);
      setSuccess("تم حذف القاعة ✅");
      fetchData();
    } catch (e) {
      setError(e.message);
    }
  };

  if (loading) return <div className="page-container" style={{ textAlign: "center", padding: 60, color: "#7a8a50" }}>جاري التحميل...</div>;

  return (
    <div className="page-container">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
        <h1 className="page-title" style={{ margin: 0 }}>🏛️ القاعات</h1>
        {canManage && (
          <button className="btn-primary" onClick={openCreate}>+ إضافة قاعة</button>
        )}
      </div>

      {error && <div style={{ marginBottom: 16, padding: "10px 16px", background: "#fee8e8", borderRadius: 10, color: "#c03030" }}>{error}</div>}
      {success && <div style={{ marginBottom: 16, padding: "10px 16px", background: "#e8f0d0", borderRadius: 10, color: "#4a6010" }}>{success}</div>}

      {showForm && (
        <div style={{ background: "rgba(255,255,255,0.95)", borderRadius: 16, padding: 24, marginBottom: 28, boxShadow: "0 4px 20px rgba(74,96,16,0.13)" }}>
          <h3 style={{ margin: "0 0 18px", color: "#2d3a10" }}>{editItem ? "تعديل القاعة" : "إضافة قاعة جديدة"}</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "#4a6010", fontWeight: 600 }}>اسم القاعة *</label>
              <input className="form-input" value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                placeholder="مثال: قاعة الأطفال" />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "#4a6010", fontWeight: 600 }}>وصف الموقع *</label>
              <input className="form-input" value={form.Location_description}
                onChange={e => setForm(p => ({ ...p, Location_description: e.target.value }))}
                placeholder="مثال: الطابق الأول - الجناح الشرقي" />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <button className="btn-primary" onClick={handleSubmit}>{editItem ? "💾 حفظ التعديل" : "➕ إضافة"}</button>
            <button onClick={() => setShowForm(false)} style={{ padding: "8px 18px", borderRadius: 8, border: "1.5px solid #ccc", background: "transparent", cursor: "pointer", fontFamily: "'Tajawal',sans-serif" }}>إلغاء</button>
          </div>
        </div>
      )}

      {halls.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: 48, marginBottom: 16 }}>🏛️</div>
          <p>لا توجد قاعات مسجلة</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
          {halls.map(hall => (
            <div key={hall.id} style={{
              background: "rgba(255,255,255,0.9)", borderRadius: 14, padding: 20,
              boxShadow: "0 2px 12px rgba(74,96,16,0.10)", border: "1px solid rgba(74,96,16,0.08)",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <span style={{ fontSize: 32 }}>🏛️</span>
                <div>
                  {/* HallResource: hall_name = name */}
                  <div style={{ fontWeight: 700, color: "#2d3a10", fontSize: 16 }}>{hall.hall_name ?? hall.name}</div>
                  <div style={{ fontSize: 11, color: "#a09070" }}>#{hall.id}</div>
                </div>
              </div>
              {/* HallResource: description = Location_description */}
              {hall.description && (
                <div style={{ fontSize: 13, color: "#7a8a50", marginBottom: 8 }}>📍 {hall.description}</div>
              )}
              <div style={{ display: "flex", gap: 12, fontSize: 12, color: "#556B2F" }}>
                {hall.total_booths !== undefined && (
                  <span>🏪 {hall.total_booths} كشك</span>
                )}
                {hall.total_events !== undefined && (
                  <span>🎪 {hall.total_events} فعالية</span>
                )}
              </div>
              {canManage && (
                <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                  <button onClick={() => openEdit(hall)} style={{ flex: 1, padding: "7px", borderRadius: 8, border: "none", background: "#e8f0d0", color: "#4a6010", cursor: "pointer", fontFamily: "'Tajawal',sans-serif", fontWeight: 600, fontSize: 13 }}>✏️ تعديل</button>
                  <button onClick={() => handleDelete(hall.id)} className="btn-danger" style={{ flex: 1, padding: "7px", fontSize: 13 }}>🗑️ حذف</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
