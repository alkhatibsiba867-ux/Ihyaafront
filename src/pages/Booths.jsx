import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { boothsAPI, publishersAPI, fairEditionsAPI } from "../api";

export default function Booths() {
  const { isAdmin, isPublisher } = useAuth();
  const [booths, setBooths] = useState([]);
  const [publishers, setPublishers] = useState([]);
  const [editions, setEditions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  // Laravel BoothController.update() accepts: location_description, publisher_id, fair_edition_id, hall_id
  // Laravel StoreBoothRequest: location_description(req), publisher_id(req), edition_id(req), hall_id(req)
  const [form, setForm] = useState({
    location_description: "",
    publisher_id: "",
    edition_id: "",      // fair_editions.id - required
    hall_id: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const canManage = (isAdmin && isAdmin()) || (isPublisher && isPublisher());

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [boothsRes, pubRes, edRes] = await Promise.all([
        boothsAPI.getAll(),
        publishersAPI.getAll(),
        fairEditionsAPI.getAll(),
      ]);
      // BoothController returns paginated: data.data.data
      const boothRaw = boothsRes?.data?.data ?? boothsRes?.data ?? boothsRes ?? [];
      setBooths(Array.isArray(boothRaw) ? boothRaw : []);
      setPublishers(Array.isArray(pubRes?.data) ? pubRes.data : pubRes?.data?.data ?? []);
      setEditions(Array.isArray(edRes?.data) ? edRes.data : edRes?.data?.data ?? []);
    } catch (e) {
      setError("تعذر تحميل البيانات: " + e.message);
    }
    setLoading(false);
  };

  const openCreate = () => {
    setEditItem(null);
    setForm({ location_description: "", publisher_id: "", edition_id: "", hall_id: "" });
    setShowForm(true);
    setError("");
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      location_description: item.location_description ?? "",
      publisher_id: item.publisher_id ?? "",
      edition_id: item.fair_edition_id ?? item.edition_id ?? "",
      hall_id: item.hall_id ?? "",
    });
    setShowForm(true);
    setError("");
  };

  const handleSubmit = async () => {
    if (!form.location_description) { setError("وصف الموقع مطلوب"); return; }
    if (!editItem && !form.publisher_id) { setError("الناشر مطلوب"); return; }
    if (!editItem && !form.edition_id) { setError("إصدار المعرض مطلوب"); return; }
    if (!editItem && !form.hall_id) { setError("القاعة مطلوبة"); return; }
    try {
      if (editItem) {
        // update يقبل: location_description, publisher_id, fair_edition_id, hall_id
        await boothsAPI.update(editItem.id, {
          location_description: form.location_description,
          publisher_id: form.publisher_id || null,
          fair_edition_id: form.edition_id || undefined,
          hall_id: form.hall_id || undefined,
        });
      } else {
        // store يقبل: location_description, publisher_id, edition_id, hall_id
        await boothsAPI.create({
          location_description: form.location_description,
          publisher_id: form.publisher_id,
          edition_id: form.edition_id,
          hall_id: form.hall_id,
        });
      }
      setSuccess(editItem ? "تم تعديل الكشك ✅" : "تم إضافة الكشك ✅");
      setShowForm(false);
      fetchData();
    } catch (e) {
      setError(e.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("هل أنت متأكد من الحذف؟")) return;
    try {
      await boothsAPI.delete(id);
      setSuccess("تم حذف الكشك ✅");
      fetchData();
    } catch (e) {
      setError(e.message);
    }
  };

  if (loading) return <div className="page-container" style={{ textAlign: "center", padding: 60, color: "#7a8a50" }}>جاري التحميل...</div>;

  return (
    <div className="page-container">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
        <h1 className="page-title" style={{ margin: 0 }}>🏪 الأكشاك</h1>
        {canManage && (
          <button className="btn-primary" onClick={openCreate}>+ إضافة كشك</button>
        )}
      </div>

      {error && <div style={{ marginBottom: 16, padding: "10px 16px", background: "#fee8e8", borderRadius: 10, color: "#c03030" }}>{error}</div>}
      {success && <div style={{ marginBottom: 16, padding: "10px 16px", background: "#e8f0d0", borderRadius: 10, color: "#4a6010" }}>{success}</div>}

      {showForm && (
        <div style={{ background: "rgba(255,255,255,0.95)", borderRadius: 16, padding: 24, marginBottom: 28, boxShadow: "0 4px 20px rgba(74,96,16,0.13)" }}>
          <h3 style={{ margin: "0 0 18px", color: "#2d3a10" }}>{editItem ? "تعديل الكشك" : "إضافة كشك جديد"}</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div style={{ gridColumn: "1/-1" }}>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "#4a6010", fontWeight: 600 }}>وصف الموقع / رقم الكشك *</label>
              <input className="form-input" value={form.location_description}
                onChange={e => setForm(p => ({ ...p, location_description: e.target.value }))}
                placeholder="مثال: الصف A - رقم 12 - بالقرب من المدخل الشمالي" />
            </div>
            {!editItem && (
              <>
                <div>
                  <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "#4a6010", fontWeight: 600 }}>إصدار المعرض *</label>
                  <select className="form-input" value={form.edition_id} onChange={e => setForm(p => ({ ...p, edition_id: e.target.value }))}>
                    <option value="">— اختر إصدار المعرض —</option>
                    {editions.map(ed => (
                      <option key={ed.id} value={ed.id}>
                        {ed.fair_theme ?? ed.period?.start ?? `إصدار #${ed.id}`}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "#4a6010", fontWeight: 600 }}>القاعة (رقم) *</label>
                  <input className="form-input" value={form.hall_id}
                    onChange={e => setForm(p => ({ ...p, hall_id: e.target.value }))}
                    placeholder="ID القاعة" type="number" />
                </div>
              </>
            )}
            <div style={{ gridColumn: "1/-1" }}>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "#4a6010", fontWeight: 600 }}>
                {editItem ? "الناشر (اتركه فارغاً لتحرير الكشك)" : "الناشر *"}
              </label>
              <select className="form-input" value={form.publisher_id} onChange={e => setForm(p => ({ ...p, publisher_id: e.target.value }))}>
                <option value="">— {editItem ? "بدون ناشر (كشك شاغر)" : "اختر ناشراً"} —</option>
                {publishers.map(p => <option key={p.id} value={p.id}>{p.name ?? p.arabic_name}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <button className="btn-primary" onClick={handleSubmit}>{editItem ? "💾 حفظ التعديل" : "➕ إضافة"}</button>
            <button onClick={() => setShowForm(false)} style={{ padding: "8px 18px", borderRadius: 8, border: "1.5px solid #ccc", background: "transparent", cursor: "pointer", fontFamily: "'Tajawal',sans-serif" }}>إلغاء</button>
          </div>
        </div>
      )}

      {booths.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: 48, marginBottom: 16 }}>🏪</div>
          <p>لا توجد أكشاك مسجلة</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
          {booths.map(booth => (
            <div key={booth.id} style={{
              background: "rgba(255,255,255,0.9)", borderRadius: 14, padding: 20,
              boxShadow: "0 2px 12px rgba(74,96,16,0.10)", border: "1px solid rgba(74,96,16,0.08)",
            }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 12 }}>
                <span style={{ fontSize: 28 }}>🏪</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: "#2d3a10", fontSize: 15, lineHeight: 1.4 }}>
                    {booth.location_description ?? `كشك #${booth.id}`}
                  </div>
                  <div style={{ fontSize: 11, color: "#a09070" }}>#{booth.id}</div>
                </div>
                <span style={{
                  background: booth.publisher_id ? "#e8f0d0" : "#f5f5f5",
                  color: booth.publisher_id ? "#4a6010" : "#999",
                  borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 700, flexShrink: 0,
                }}>
                  {booth.publisher_id ? "محجوز" : "شاغر"}
                </span>
              </div>
              {booth.publisher && (
                <div style={{ fontSize: 13, color: "#556B2F", marginBottom: 6 }}>
                  🏢 {booth.publisher?.arabic_name ?? booth.publisher?.name ?? "—"}
                </div>
              )}
              {booth.hall && (
                <div style={{ fontSize: 13, color: "#7a8a50", marginBottom: 6 }}>
                  🏛️ {booth.hall?.hall_name ?? booth.hall?.name ?? `قاعة ${booth.hall_id}`}
                </div>
              )}
              {booth.fairEdition && (
                <div style={{ fontSize: 12, color: "#a09070" }}>
                  📅 {booth.fairEdition?.fair_theme ?? `إصدار #${booth.fairEdition?.id}`}
                </div>
              )}
              {canManage && (
                <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                  <button onClick={() => openEdit(booth)} style={{ flex: 1, padding: "7px", borderRadius: 8, border: "none", background: "#e8f0d0", color: "#4a6010", cursor: "pointer", fontFamily: "'Tajawal',sans-serif", fontWeight: 600, fontSize: 13 }}>✏️ تعديل</button>
                  <button onClick={() => handleDelete(booth.id)} className="btn-danger" style={{ flex: 1, padding: "7px", fontSize: 13 }}>🗑️ حذف</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
