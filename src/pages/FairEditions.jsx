import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { fairEditionsAPI, publishersAPI, fairEditionPublishersAPI } from "../api";

export default function FairEditions() {
  const { isAdmin, isPublisher } = useAuth();
  const [editions, setEditions] = useState([]);
  const [publishers, setPublishers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showPublisherLink, setShowPublisherLink] = useState(null);
  const [editItem, setEditItem] = useState(null);
  // Laravel StoreFairEditionRequest:
  // start_date(req), end_date(req), location_details(req), theme(nullable), status(req: upcoming|active|finished), map_url(nullable)
  // Laravel FairEditionResource returns:
  // id, period.start, period.end, location(=location_details), fair_theme(=theme), current_status(=status), map_link(=map_url)
  const [form, setForm] = useState({
    start_date: "",
    end_date: "",
    location_details: "",
    theme: "",
    status: "upcoming",     // required: upcoming | active | finished
    map_url: "",
  });
  // Laravel StoreFairEditionPublisherRequest:
  // fair_edition_id(req), publisher_id(req), contractBooking_date(req), booth_id(nullable), booth_number(nullable), status(nullable), attachments(nullable)
  const [linkForm, setLinkForm] = useState({
    publisher_id: "",
    contractBooking_date: "",
    booth_number: "",
    status: "pending",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const canManage = isAdmin && isAdmin();
  const canLink = (isAdmin && isAdmin()) || (isPublisher && isPublisher());

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [edRes, pubRes] = await Promise.all([
        fairEditionsAPI.getAll(),
        publishersAPI.getAll(),
      ]);
      const edRaw = edRes?.data ?? edRes ?? [];
      setEditions(Array.isArray(edRaw) ? edRaw : []);
      setPublishers(Array.isArray(pubRes?.data) ? pubRes.data : pubRes?.data?.data ?? []);
    } catch (e) {
      setError("تعذر تحميل البيانات: " + e.message);
    }
    setLoading(false);
  };

  const openCreate = () => {
    setEditItem(null);
    setForm({ start_date: "", end_date: "", location_details: "", theme: "", status: "upcoming", map_url: "" });
    setShowForm(true);
    setError("");
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      start_date: item.period?.start ?? item.start_date ?? "",
      end_date: item.period?.end ?? item.end_date ?? "",
      // FairEditionResource: location = location_details
      location_details: item.location ?? item.location_details ?? "",
      // FairEditionResource: fair_theme = theme
      theme: item.fair_theme ?? item.theme ?? "",
      // FairEditionResource: current_status = status
      status: item.current_status ?? item.status ?? "upcoming",
      // FairEditionResource: map_link = map_url
      map_url: item.map_link ?? item.map_url ?? "",
    });
    setShowForm(true);
    setError("");
  };

  const handleSubmit = async () => {
    if (!form.start_date) { setError("تاريخ البدء مطلوب"); return; }
    if (!form.end_date) { setError("تاريخ الانتهاء مطلوب"); return; }
    if (!form.location_details) { setError("تفاصيل الموقع مطلوبة"); return; }
    if (!form.status) { setError("الحالة مطلوبة"); return; }
    try {
      if (editItem) {
        await fairEditionsAPI.update(editItem.id, form);
      } else {
        await fairEditionsAPI.create(form);
      }
      setSuccess(editItem ? "تم تعديل الإصدار ✅" : "تم إضافة الإصدار ✅");
      setShowForm(false);
      fetchData();
    } catch (e) {
      setError(e.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("هل أنت متأكد من الحذف؟")) return;
    try {
      await fairEditionsAPI.delete(id);
      setSuccess("تم حذف الإصدار ✅");
      fetchData();
    } catch (e) {
      setError(e.message);
    }
  };

  const handleLinkPublisher = async () => {
    if (!linkForm.publisher_id) { setError("اختر ناشراً"); return; }
    if (!linkForm.contractBooking_date) { setError("تاريخ العقد مطلوب"); return; }
    try {
      await fairEditionPublishersAPI.create({
        fair_edition_id: showPublisherLink,
        publisher_id: linkForm.publisher_id,
        contractBooking_date: linkForm.contractBooking_date,
        booth_number: linkForm.booth_number || undefined,
        status: linkForm.status || "pending",
      });
      setSuccess("تم ربط الناشر بالإصدار ✅");
      setShowPublisherLink(null);
      setLinkForm({ publisher_id: "", contractBooking_date: "", booth_number: "", status: "pending" });
    } catch (e) {
      setError(e.message);
    }
  };

  const statusLabel = (s) => ({ upcoming: "قادم", active: "جاري", finished: "منتهي" }[s] ?? s);
  const statusColor = (s) => ({
    upcoming: ["#e8f0d0", "#4a6010"],
    active: ["#d0f0e8", "#107040"],
    finished: ["#f0e8d0", "#905010"],
  }[s] ?? ["#f5f5f5", "#888"]);

  if (loading) return <div className="page-container" style={{ textAlign: "center", padding: 60, color: "#7a8a50" }}>جاري التحميل...</div>;

  return (
    <div className="page-container">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
        <h1 className="page-title" style={{ margin: 0 }}>📅 إصدارات المعرض</h1>
        {canManage && <button className="btn-primary" onClick={openCreate}>+ إضافة إصدار</button>}
      </div>

      {error && <div style={{ marginBottom: 16, padding: "10px 16px", background: "#fee8e8", borderRadius: 10, color: "#c03030" }}>{error}</div>}
      {success && <div style={{ marginBottom: 16, padding: "10px 16px", background: "#e8f0d0", borderRadius: 10, color: "#4a6010" }}>{success}</div>}

      {showForm && (
        <div style={{ background: "rgba(255,255,255,0.95)", borderRadius: 16, padding: 24, marginBottom: 28, boxShadow: "0 4px 20px rgba(74,96,16,0.13)" }}>
          <h3 style={{ margin: "0 0 18px", color: "#2d3a10" }}>{editItem ? "تعديل الإصدار" : "إضافة إصدار جديد"}</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "#4a6010", fontWeight: 600 }}>تاريخ البدء *</label>
              <input className="form-input" type="date" value={form.start_date} onChange={e => setForm(p => ({ ...p, start_date: e.target.value }))} />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "#4a6010", fontWeight: 600 }}>تاريخ الانتهاء *</label>
              <input className="form-input" type="date" value={form.end_date} onChange={e => setForm(p => ({ ...p, end_date: e.target.value }))} />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "#4a6010", fontWeight: 600 }}>الحالة *</label>
              <select className="form-input" value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
                <option value="upcoming">قادم</option>
                <option value="active">جاري الآن</option>
                <option value="finished">منتهي</option>
              </select>
            </div>
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "#4a6010", fontWeight: 600 }}>الثيم / الشعار</label>
              <input className="form-input" value={form.theme} onChange={e => setForm(p => ({ ...p, theme: e.target.value }))} placeholder="مثال: معرض الكتاب الخليجي" />
            </div>
            <div style={{ gridColumn: "1/-1" }}>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "#4a6010", fontWeight: 600 }}>تفاصيل الموقع *</label>
              <input className="form-input" value={form.location_details} onChange={e => setForm(p => ({ ...p, location_details: e.target.value }))} placeholder="مثال: مركز الرياض للمعارض - الصالة الرئيسية" />
            </div>
            <div style={{ gridColumn: "1/-1" }}>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "#4a6010", fontWeight: 600 }}>رابط الخريطة</label>
              <input className="form-input" value={form.map_url} onChange={e => setForm(p => ({ ...p, map_url: e.target.value }))} placeholder="https://maps.google.com/..." type="url" />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <button className="btn-primary" onClick={handleSubmit}>{editItem ? "💾 حفظ التعديل" : "➕ إضافة"}</button>
            <button onClick={() => setShowForm(false)} style={{ padding: "8px 18px", borderRadius: 8, border: "1.5px solid #ccc", background: "transparent", cursor: "pointer", fontFamily: "'Tajawal',sans-serif" }}>إلغاء</button>
          </div>
        </div>
      )}

      {/* نافذة ربط الناشر */}
      {showPublisherLink && (
        <div style={{ background: "rgba(255,255,255,0.95)", borderRadius: 16, padding: 24, marginBottom: 28, boxShadow: "0 4px 20px rgba(74,96,16,0.13)", border: "2px solid #a0c060" }}>
          <h3 style={{ margin: "0 0 18px", color: "#2d3a10" }}>🔗 ربط ناشر بالإصدار #{showPublisherLink}</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "#4a6010", fontWeight: 600 }}>الناشر *</label>
              <select className="form-input" value={linkForm.publisher_id} onChange={e => setLinkForm(p => ({ ...p, publisher_id: e.target.value }))}>
                <option value="">— اختر ناشراً —</option>
                {publishers.map(p => <option key={p.id} value={p.id}>{p.name ?? p.arabic_name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "#4a6010", fontWeight: 600 }}>تاريخ العقد *</label>
              <input className="form-input" type="date" value={linkForm.contractBooking_date} onChange={e => setLinkForm(p => ({ ...p, contractBooking_date: e.target.value }))} />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "#4a6010", fontWeight: 600 }}>رقم الكشك</label>
              <input className="form-input" value={linkForm.booth_number} onChange={e => setLinkForm(p => ({ ...p, booth_number: e.target.value }))} placeholder="اختياري" />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "#4a6010", fontWeight: 600 }}>الحالة</label>
              <select className="form-input" value={linkForm.status} onChange={e => setLinkForm(p => ({ ...p, status: e.target.value }))}>
                <option value="pending">معلق</option>
                <option value="approved">موافق عليه</option>
                <option value="rejected">مرفوض</option>
              </select>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <button className="btn-primary" onClick={handleLinkPublisher}>🔗 ربط</button>
            <button onClick={() => setShowPublisherLink(null)} style={{ padding: "8px 18px", borderRadius: 8, border: "1.5px solid #ccc", background: "transparent", cursor: "pointer", fontFamily: "'Tajawal',sans-serif" }}>إلغاء</button>
          </div>
        </div>
      )}

      {editions.length === 0 ? (
        <div className="empty-state"><div style={{ fontSize: 48, marginBottom: 16 }}>📅</div><p>لا توجد إصدارات مسجلة</p></div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
          {editions.map(ed => {
            const [bg, color] = statusColor(ed.current_status ?? ed.status);
            return (
              <div key={ed.id} style={{ background: "rgba(255,255,255,0.9)", borderRadius: 14, padding: 20, boxShadow: "0 2px 12px rgba(74,96,16,0.10)", border: "1px solid rgba(74,96,16,0.08)" }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
                  <div>
                    {/* FairEditionResource: fair_theme = theme */}
                    <div style={{ fontWeight: 700, color: "#2d3a10", fontSize: 16 }}>
                      {ed.fair_theme ?? `إصدار #${ed.id}`}
                    </div>
                    <span style={{ background: bg, color, borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 700, display: "inline-block", marginTop: 4 }}>
                      {statusLabel(ed.current_status ?? ed.status)}
                    </span>
                  </div>
                  <span style={{ background: "#e8f0d0", color: "#4a6010", borderRadius: 8, padding: "3px 10px", fontSize: 12, fontWeight: 700 }}>#{ed.id}</span>
                </div>
                {/* FairEditionResource: period.start, period.end */}
                {ed.period?.start && <div style={{ fontSize: 13, color: "#7a8a50", marginBottom: 4 }}>من: {ed.period.start} — إلى: {ed.period.end}</div>}
                {/* FairEditionResource: location = location_details */}
                {ed.location && <div style={{ fontSize: 13, color: "#7a8a50", marginBottom: 4 }}>📍 {ed.location}</div>}
                {/* FairEditionResource: map_link = map_url */}
                {ed.map_link && <a href={ed.map_link} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: "#556B2F" }}>🗺️ الخريطة</a>}
                <div style={{ display: "flex", gap: 8, marginTop: 4, fontSize: 12, color: "#a09070" }}>
                  {ed.booths_count !== undefined && <span>🏪 {ed.booths_count} كشك</span>}
                  {ed.events_count !== undefined && <span>🎪 {ed.events_count} فعالية</span>}
                </div>
                {(canManage || canLink) && (
                  <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
                    {canLink && (
                      <button onClick={() => { setShowPublisherLink(ed.id); setShowForm(false); }} style={{ padding: "7px 12px", borderRadius: 8, border: "none", background: "#e8f0d0", color: "#4a6010", cursor: "pointer", fontFamily: "'Tajawal',sans-serif", fontWeight: 600, fontSize: 13 }}>🔗 ربط ناشر</button>
                    )}
                    {canManage && (
                      <>
                        <button onClick={() => { openEdit(ed); setShowPublisherLink(null); }} style={{ padding: "7px 12px", borderRadius: 8, border: "none", background: "#e8f0d0", color: "#4a6010", cursor: "pointer", fontFamily: "'Tajawal',sans-serif", fontWeight: 600, fontSize: 13 }}>✏️ تعديل</button>
                        <button onClick={() => handleDelete(ed.id)} className="btn-danger" style={{ padding: "7px 12px", fontSize: 13 }}>🗑️ حذف</button>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
