import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { booksAPI, categoriesAPI, authorsAPI, boothsAPI, hallsAPI } from "../api";

const BASE_URL = "http://localhost:8000";

function getSafeCover(cover) {
  if (!cover) return null;
  // معاينة محلية (blob أو data URL) — تُعاد مباشرة
  if (cover.startsWith("data:") || cover.startsWith("blob:")) return cover;
  // رابط كامل من السيرفر — يُعاد مباشرة بدون تعديل
  if (cover.startsWith("http")) return cover;
  // مسار نسبي يبدأ بـ /storage/ أو storage/
  if (cover.startsWith("/storage/")) return `${BASE_URL}${cover}`;
  if (cover.startsWith("storage/")) return `${BASE_URL}/${cover}`;
  // مسار مخزّن في DB مثل books_covers/xxx.jpg
  return `${BASE_URL}/storage/${cover}`;
}

// ─── مودال طلب حجز جناح ──────────────────────────────────────
function BoothRequestModal({ publisherId, onClose, onSuccess }) {
  const [halls, setHalls]       = useState([]);
  const [booths, setBooths]     = useState([]);
  const [hallId, setHallId]     = useState("");
  const [boothId, setBoothId]   = useState("");
  const [notes, setNotes]       = useState("");
  const [loading, setLoading]   = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]       = useState("");

  useEffect(() => {
    Promise.all([hallsAPI.getAll(), boothsAPI.getAll()])
      .then(([hallsRes, boothsRes]) => {
        // hallsAPI يُعيد { data: [...] } (collection)
        const rawHalls  = hallsRes?.data  ?? hallsRes  ?? [];
        // boothsAPI يُعيد { status, data: { data: [...] } } (paginated)
        const rawBooths = boothsRes?.data?.data ?? boothsRes?.data ?? boothsRes ?? [];
        setHalls(Array.isArray(rawHalls)   ? rawHalls  : []);
        setBooths(Array.isArray(rawBooths) ? rawBooths : []);
      })
      .catch(() => setError("تعذّر تحميل القاعات والأجنحة"))
      .finally(() => setLoading(false));
  }, []);

  const filteredBooths = booths.filter(b => {
    // عرض الأجنحة المتاحة فقط: لا يوجد حالة حجز أو تم الرفض
    const available = !b.booking_status || b.booking_status === "rejected";
    if (!available) return false;
    // فلترة إضافية بالقاعة إذا تم اختيارها
    if (hallId && String(b.hall_id) !== String(hallId)) return false;
    return true;
  });

  const handleSubmit = async () => {
    setError("");
    if (!boothId) { setError("يرجى اختيار جناح"); return; }
    setSubmitting(true);
    try {
      await boothsAPI.update(boothId, {
        publisher_id:         publisherId,
        booking_status:       "pending",
        location_description: notes.trim() || undefined,
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || "حدث خطأ أثناء إرسال الطلب");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 }}>
      <div style={{ background: "#fff", borderRadius: 18, padding: 32, width: "100%", maxWidth: 480, boxShadow: "0 8px 40px rgba(0,0,0,0.18)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "#2d3a10", margin: 0 }}>🏪 طلب حجز جناح</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: "#888" }}>✕</button>
        </div>
        <div style={{ background: "#fff8e8", border: "1px solid #D6B85A", borderRadius: 8, padding: "10px 14px", marginBottom: 20, fontSize: 13, color: "#7a5a00" }}>
          ملاحظة: سيتم إرسال طلبك للمراجعة من قبل الإدارة
        </div>
        {loading ? (
          <div style={{ textAlign: "center", padding: 30, color: "#7a8a50" }}>جاري تحميل البيانات...</div>
        ) : (
          <>
            <div className="form-group">
              <label style={{ fontWeight: 700, fontSize: 14, color: "#2d3a10", display: "block", marginBottom: 6 }}>القاعة</label>
              <select className="form-input" value={hallId} onChange={e => { setHallId(e.target.value); setBoothId(""); }} style={{ fontFamily: "'Tajawal', sans-serif" }}>
                <option value="">— اختر قاعة (اختياري) —</option>
                {halls.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label style={{ fontWeight: 700, fontSize: 14, color: "#2d3a10", display: "block", marginBottom: 6 }}>الجناح *</label>
              {filteredBooths.length === 0 ? (
                <div style={{ fontSize: 13, color: "#a09070", padding: "8px 0" }}>
                  {hallId ? "لا توجد أجنحة متاحة في هذه القاعة" : "لا توجد أجنحة متاحة للحجز حالياً"}
                </div>
              ) : (
                <select className="form-input" value={boothId} onChange={e => setBoothId(e.target.value)} style={{ fontFamily: "'Tajawal', sans-serif" }}>
                  <option value="">— اختر جناحاً متاحاً —</option>
                  {filteredBooths.map(b => (
                    <option key={b.id} value={b.id}>
                      جناح #{b.booth_number ?? b.id}
                      {b.hall?.name ? ` — ${b.hall.name}` : ""}
                      {b.location_description ? ` (${b.location_description})` : ""}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div className="form-group">
              <label style={{ fontWeight: 700, fontSize: 14, color: "#2d3a10", display: "block", marginBottom: 6 }}>ملاحظات (اختياري)</label>
              <textarea className="form-input" value={notes} onChange={e => setNotes(e.target.value)} placeholder="أي متطلبات أو ملاحظات خاصة..." rows={3} style={{ resize: "vertical", fontFamily: "'Tajawal', sans-serif" }} />
            </div>
            {error && (
              <div style={{ background: "#fee8e8", border: "1px solid #e05050", borderRadius: 8, padding: "10px 14px", marginBottom: 14, fontSize: 13, color: "#c03030" }}>
                ⚠️ {error}
              </div>
            )}
            <div style={{ display: "flex", gap: 12 }}>
              <button className="btn-primary" style={{ flex: 1, fontSize: 15, padding: "11px", opacity: submitting ? 0.7 : 1 }} onClick={handleSubmit} disabled={submitting}>
                {submitting ? "⏳ جاري الإرسال..." : "📨 إرسال الطلب"}
              </button>
              <button onClick={onClose} style={{ flex: 1, fontSize: 15, padding: "11px", borderRadius: 10, border: "1.5px solid #d0d8b0", background: "#fafaf8", color: "#888", cursor: "pointer", fontFamily: "'Tajawal', sans-serif" }}>
                إلغاء
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── مودال إضافة كتاب ────────────────────────────────────────
function AddBookModal({ onClose, onSuccess, publisherId }) {
  const [form, setForm] = useState({
    title: "", description: "",
    publication_year: new Date().getFullYear(),
    language: "ar", authorName: "", selectedCategories: [],
  });
  const [apiCategories, setApiCategories] = useState([]);
  const [loadingCats, setLoadingCats]     = useState(true);
  const [imageFile, setImageFile]         = useState(null);
  const [imagePreview, setImagePreview]   = useState(null);
  const [categorySearch, setCategorySearch]           = useState("");
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState("");

  // جلب التصنيفات من الباك فقط
  useEffect(() => {
    setLoadingCats(true);
    categoriesAPI.getAll()
      .then(r => {
        const raw = r?.data?.data ?? r?.data ?? r ?? [];
        const fetched = Array.isArray(raw) ? raw : [];
        setApiCategories(fetched.map(c => ({ id: c.id, name: c.name, icon: "📚" })));
      })
      .catch(() => setApiCategories([]))
      .finally(() => setLoadingCats(false));
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0]; if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = ev => setImagePreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const toggleCategory = (cat) => {
    const already = form.selectedCategories.find(c => c.id === cat.id);
    if (already) setForm(f => ({ ...f, selectedCategories: f.selectedCategories.filter(c => c.id !== cat.id) }));
    else setForm(f => ({ ...f, selectedCategories: [...f.selectedCategories, cat] }));
  };

  const filteredCats = apiCategories.filter(c => c.name.includes(categorySearch));

  const handleSubmit = async () => {
    setError("");
    if (!form.title.trim()) { setError("عنوان الكتاب مطلوب"); return; }
    if (!form.authorName.trim()) { setError("اسم المؤلف مطلوب"); return; }
    if (form.selectedCategories.length === 0) { setError("اختر تصنيفاً واحداً على الأقل"); return; }
    setSubmitting(true);
    try {
      let authorId = null;
      try {
        const allAuthors = await authorsAPI.getAll();
        const authorsList = Array.isArray(allAuthors?.data ?? allAuthors) ? (allAuthors?.data ?? allAuthors) : [];
        const existing = authorsList.find(a => a.name?.trim().toLowerCase() === form.authorName.trim().toLowerCase());
        if (existing) {
          authorId = existing.id;
        } else {
          const created = await authorsAPI.create(form.authorName.trim());
          authorId = created?.id ?? created?.data?.id ?? null;
          if (!authorId) {
            const retry = await authorsAPI.getAll();
            const retryList = Array.isArray(retry?.data ?? retry) ? (retry?.data ?? retry) : [];
            const found = retryList.find(a => a.name?.trim().toLowerCase() === form.authorName.trim().toLowerCase());
            if (found) authorId = found.id;
          }
        }
      } catch (_) { /* تجاهل خطأ المؤلف */ }

      const bookPayload = {
        title: form.title.trim(),
        description: form.description.trim() || null,
        publication_year: Number(form.publication_year),
        language: form.language,
        categories: form.selectedCategories.map(c => c.id),
        publishers: [Number(publisherId)],
      };
      if (authorId) bookPayload.authors = [authorId];
      if (!authorId && form.authorName.trim()) bookPayload.author_name = form.authorName.trim();
      if (imageFile) bookPayload._imageFile = imageFile;

      await booksAPI.create(bookPayload);
      onSuccess(); onClose();
    } catch (err) {
      setError(err.message || "حدث خطأ أثناء إضافة الكتاب");
    } finally { setSubmitting(false); }
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 }}>
      <div style={{ background: "#fff", borderRadius: 18, padding: 32, width: "100%", maxWidth: 560, maxHeight: "93vh", overflowY: "auto", boxShadow: "0 8px 40px rgba(0,0,0,0.18)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "#2d3a10", margin: 0 }}>➕ إضافة كتاب جديد</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: "#888" }}>✕</button>
        </div>
        <div className="form-group">
          <label style={{ fontWeight: 700, fontSize: 14, color: "#2d3a10", display: "block", marginBottom: 8 }}>صورة غلاف الكتاب</label>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 80, height: 110, borderRadius: 10, border: "2px dashed #c8d8a0", background: "#f8faf0", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0 }}>
              {imagePreview ? <img src={imagePreview} alt="preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: 32, color: "#c8d8a0" }}>📷</span>}
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: "inline-block", padding: "9px 18px", borderRadius: 9, background: "#556B2F", color: "white", fontSize: 13, cursor: "pointer", fontFamily: "'Tajawal', sans-serif", marginBottom: 6 }}>
                📁 اختر صورة
                <input type="file" accept="image/*" style={{ display: "none" }} onChange={handleImageChange} />
              </label>
              {imageFile
                ? <div style={{ fontSize: 12, color: "#4a6010", marginTop: 4 }}>✅ {imageFile.name}</div>
                : <div style={{ fontSize: 11, color: "#a09070", marginTop: 4 }}>PNG, JPG, WEBP — اختياري</div>}
            </div>
          </div>
        </div>
        <div className="form-group">
          <label>عنوان الكتاب *</label>
          <input className="form-input" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="أدخل عنوان الكتاب" />
        </div>
        <div className="form-group">
          <label>اسم المؤلف *</label>
          <input className="form-input" value={form.authorName} onChange={e => setForm({ ...form, authorName: e.target.value })} placeholder="أدخل اسم المؤلف" />
        </div>
        <div className="form-group">
          <label>الوصف</label>
          <textarea className="form-input" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="وصف مختصر للكتاب" rows={3} style={{ resize: "vertical", fontFamily: "'Tajawal', sans-serif" }} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div className="form-group">
            <label>سنة النشر *</label>
            <input className="form-input" type="number" value={form.publication_year} onChange={e => setForm({ ...form, publication_year: parseInt(e.target.value) })} min={1800} max={new Date().getFullYear()} />
          </div>
          <div className="form-group">
            <label>اللغة *</label>
            <select className="form-input" value={form.language} onChange={e => setForm({ ...form, language: e.target.value })} style={{ fontFamily: "'Tajawal', sans-serif" }}>
              <option value="ar">العربية</option>
              <option value="en">الإنجليزية</option>
              <option value="fr">الفرنسية</option>
              <option value="de">الألمانية</option>
              <option value="other">أخرى</option>
            </select>
          </div>
        </div>
        <div className="form-group">
          <label>التصنيف * (اختر واحداً أو أكثر)</label>
          {form.selectedCategories.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6, marginBottom: 10 }}>
              {form.selectedCategories.map(cat => (
                <span key={cat.id} style={{ background: "#556B2F", color: "white", borderRadius: 20, padding: "4px 12px", fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 5 }}>
                  📚 {cat.name}
                  <span onClick={() => toggleCategory(cat)} style={{ cursor: "pointer", opacity: 0.8, fontSize: 14, marginRight: 2 }}>✕</span>
                </span>
              ))}
            </div>
          )}
          <div style={{ position: "relative" }}>
            <input className="form-input" value={categorySearch}
              onChange={e => { setCategorySearch(e.target.value); setShowCategoryDropdown(true); }}
              onFocus={() => setShowCategoryDropdown(true)}
              onBlur={() => setTimeout(() => setShowCategoryDropdown(false), 200)}
              placeholder={loadingCats ? "جاري تحميل التصنيفات..." : "🔍 ابحث عن تصنيف..."}
              disabled={loadingCats} autoComplete="off" />
            {showCategoryDropdown && !loadingCats && (
              <div style={{ position: "absolute", top: "calc(100% + 4px)", right: 0, left: 0, background: "white", border: "1.5px solid #d0d8b0", borderRadius: 10, boxShadow: "0 6px 24px rgba(0,0,0,0.13)", zIndex: 200, maxHeight: 240, overflowY: "auto" }}>
                {filteredCats.length === 0
                  ? <div style={{ padding: "12px 16px", color: "#a09070", fontSize: 13 }}>لا توجد نتائج</div>
                  : filteredCats.map(c => {
                    const selected = form.selectedCategories.some(s => s.id === c.id);
                    return (
                      <div key={c.id} onMouseDown={() => { toggleCategory(c); setCategorySearch(""); }}
                        style={{ padding: "10px 16px", cursor: "pointer", fontSize: 13, borderBottom: "1px solid #f0ede0", fontFamily: "'Tajawal', sans-serif", background: selected ? "#f0f4e8" : "white", color: selected ? "#4a6010" : "#333", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span>📚 {c.name}</span>
                        {selected && <span style={{ color: "#556B2F", fontSize: 16, fontWeight: 700 }}>✓</span>}
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
          {!showCategoryDropdown && !categorySearch && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
              {apiCategories.map(c => {
                const selected = form.selectedCategories.some(s => s.id === c.id);
                return (
                  <button key={c.id} type="button" onClick={() => toggleCategory(c)}
                    style={{ padding: "5px 12px", borderRadius: 20, fontSize: 12, border: `1.5px solid ${selected ? "#556B2F" : "#d0c8a8"}`, background: selected ? "#556B2F" : "rgba(255,255,255,0.8)", color: selected ? "white" : "#4a6010", cursor: "pointer", fontFamily: "'Tajawal', sans-serif", fontWeight: selected ? 700 : 400, transition: "all 0.15s", display: "flex", alignItems: "center", gap: 4 }}>
                    📚 {c.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        {error && <div style={{ background: "#fee8e8", border: "1px solid #e05050", borderRadius: 8, padding: "10px 14px", marginBottom: 14, fontSize: 13, color: "#c03030" }}>⚠️ {error}</div>}
        <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
          <button className="btn-primary" style={{ flex: 1, fontSize: 15, padding: "11px", opacity: submitting ? 0.7 : 1 }} onClick={handleSubmit} disabled={submitting}>
            {submitting ? "⏳ جاري الحفظ..." : "💾 حفظ الكتاب"}
          </button>
          <button onClick={onClose} style={{ flex: 1, fontSize: 15, padding: "11px", borderRadius: 10, border: "1.5px solid #d0d8b0", background: "#fafaf8", color: "#888", cursor: "pointer", fontFamily: "'Tajawal', sans-serif" }}>
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── مودال تأكيد الحذف ───────────────────────────────────────
function DeleteConfirmModal({ book, onConfirm, onClose, loading }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 }}>
      <div style={{ background: "#fff", borderRadius: 18, padding: 32, width: "100%", maxWidth: 400, textAlign: "center", boxShadow: "0 8px 40px rgba(0,0,0,0.18)" }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🗑️</div>
        <h3 style={{ fontSize: 18, fontWeight: 800, color: "#2d3a10", marginBottom: 8 }}>حذف الكتاب</h3>
        <p style={{ fontSize: 14, color: "#666", marginBottom: 24 }}>
          هل أنت متأكد من حذف كتاب<br />
          <strong style={{ color: "#c03030" }}>"{book?.title}"</strong>؟<br />
          <span style={{ fontSize: 12, color: "#aaa" }}>لا يمكن التراجع عن هذا الإجراء</span>
        </p>
        <div style={{ display: "flex", gap: 12 }}>
          <button onClick={onConfirm} disabled={loading} style={{ flex: 1, padding: "11px", borderRadius: 10, border: "none", background: loading ? "#e0a0a0" : "#c0392b", color: "white", fontSize: 14, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", fontFamily: "'Tajawal', sans-serif" }}>
            {loading ? "جاري الحذف..." : "🗑️ نعم، احذف"}
          </button>
          <button onClick={onClose} style={{ flex: 1, padding: "11px", borderRadius: 10, border: "1.5px solid #d0d8b0", background: "#fafaf8", color: "#888", fontSize: 14, cursor: "pointer", fontFamily: "'Tajawal', sans-serif" }}>
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── الصفحة الرئيسية ─────────────────────────────────────────
export default function PublisherDashboard() {
  const { currentUser, isPublisher } = useAuth();
  const navigate = useNavigate();
  const [books, setBooks]                     = useState([]);
  const [loading, setLoading]                 = useState(true);
  const [showAddModal, setShowAddModal]       = useState(false);
  const [showBoothModal, setShowBoothModal]   = useState(false);
  const [deleteTarget, setDeleteTarget]       = useState(null);
  const [deleteLoading, setDeleteLoading]     = useState(false);
  const [msg, setMsg]   = useState({ text: "", type: "" });
  const [search, setSearch] = useState("");

  const publisherId = currentUser?.publisher_id;

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const res = await booksAPI.getAll({ publisher_id: publisherId });
      const raw = res?.data?.data ?? res?.data ?? res ?? [];
      setBooks(Array.isArray(raw) ? raw : []);
    } catch { setBooks([]); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (publisherId) fetchBooks();
    else setLoading(false);
  }, [publisherId]);

  const showMsg = (text, type = "success") => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: "", type: "" }), 3500);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await booksAPI.delete(deleteTarget.id);
      setBooks(prev => prev.filter(b => b.id !== deleteTarget.id));
      showMsg(`✅ تم حذف "${deleteTarget.title}" بنجاح`);
      setDeleteTarget(null);
    } catch (err) {
      showMsg(`❌ ${err.message}`, "error");
      setDeleteTarget(null);
    } finally { setDeleteLoading(false); }
  };

  if (!currentUser) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div style={{ fontSize: 48, marginBottom: 16 }}>🔒</div>
          <p>يرجى تسجيل الدخول أولاً</p>
          <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => navigate("/login")}>تسجيل الدخول</button>
        </div>
      </div>
    );
  }

  if (!isPublisher()) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div style={{ fontSize: 48, marginBottom: 16 }}>⛔</div>
          <p>هذه الصفحة للناشرين فقط</p>
          <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => navigate("/")}>العودة للرئيسية</button>
        </div>
      </div>
    );
  }

  const filtered = books.filter(b => b.title?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="page-container">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 28 }}>
        <div>
          <h1 className="page-title" style={{ margin: 0 }}>📚 لوحة الناشر</h1>
          <p style={{ fontSize: 14, color: "#7a8a50", marginTop: 4 }}>مرحباً، <strong>{currentUser.name}</strong></p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 20px", fontSize: 14 }} onClick={() => setShowAddModal(true)}>
            ➕ إضافة كتاب
          </button>
          <button onClick={() => setShowBoothModal(true)} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 20px", fontSize: 14, borderRadius: 10, border: "1.5px solid #556B2F", background: "white", color: "#556B2F", cursor: "pointer", fontFamily: "'Tajawal', sans-serif", fontWeight: 700 }}>
            🏪 طلب حجز جناح
          </button>
        </div>
      </div>

      {msg.text && (
        <div style={{ background: msg.type === "error" ? "#fee8e8" : "#e8f4e8", border: `1px solid ${msg.type === "error" ? "#e05050" : "#4a8050"}`, borderRadius: 10, padding: "12px 16px", marginBottom: 20, fontSize: 14, color: msg.type === "error" ? "#c03030" : "#2d6030" }}>
          {msg.text}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 16, marginBottom: 28 }}>
        {[
          { label: "إجمالي الكتب",  value: books.length,                                                                          icon: "📚", color: "#556B2F" },
          { label: "بالعربية",      value: books.filter(b => b.language === "ar" || b.language === "العربية").length,             icon: "🌍", color: "#4a6010" },
          { label: "بالإنجليزية",   value: books.filter(b => b.language === "en" || b.language === "الإنجليزية").length,          icon: "🌐", color: "#7a8a50" },
        ].map((s, i) => (
          <div key={i} style={{ background: "rgba(255,255,255,0.88)", borderRadius: 14, padding: 20, textAlign: "center", boxShadow: "0 2px 12px rgba(74,96,16,0.10)" }}>
            <div style={{ fontSize: 28, marginBottom: 6 }}>{s.icon}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 13, color: "#7a8a50" }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ marginBottom: 20 }}>
        <input className="form-input" value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 ابحث في كتبك..." style={{ maxWidth: 340 }} />
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: 60, color: "#7a8a50" }}>جاري التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
          <p style={{ color: "#a09070" }}>{search ? "لا توجد نتائج للبحث" : "لم تضف أي كتاب بعد"}</p>
          {!search && <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => setShowAddModal(true)}>➕ أضف أول كتاب</button>}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {filtered.map(book => (
            <div key={book.id} style={{ background: "rgba(255,255,255,0.92)", borderRadius: 14, padding: "18px 20px", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", boxShadow: "0 2px 10px rgba(74,96,16,0.08)", border: "1px solid rgba(74,96,16,0.08)" }}>
              <div style={{ width: 52, height: 68, borderRadius: 8, flexShrink: 0, background: "linear-gradient(135deg, #e8f0d0, #c8d8a0)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, overflow: "hidden" }}>
                {book.cover_image ? <img src={getSafeCover(book.cover_image)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : "📖"}
              </div>
              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#2d3a10", marginBottom: 4 }}>{book.title}</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 4 }}>
                  {book.authors?.map(a => (
                    <span key={a.id} style={{ fontSize: 12, background: "#e8f0d0", color: "#4a6010", borderRadius: 20, padding: "2px 10px", fontWeight: 600 }}>✍️ {a.name}</span>
                  ))}
                  {book.categories?.map(c => (
                    <span key={c.id} style={{ fontSize: 12, background: "#f0f4e8", color: "#7a8a50", borderRadius: 20, padding: "2px 10px" }}>📚 {c.name}</span>
                  ))}
                </div>
                <div style={{ fontSize: 12, color: "#a09070", display: "flex", gap: 12, flexWrap: "wrap" }}>
                  <span>📅 {book.publication_year}</span>
                  <span>🌐 {book.language}</span>
                  <span>⭐ {Number(book.avg_rating || 0).toFixed(1)} ({book.book_ratings_count || 0} تقييم)</span>
                </div>
              </div>
              <button onClick={() => setDeleteTarget(book)} style={{ padding: "8px 16px", borderRadius: 8, border: "none", background: "#fee8e8", color: "#c03030", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "'Tajawal', sans-serif", flexShrink: 0 }}
                onMouseEnter={e => e.currentTarget.style.background = "#fdd0d0"}
                onMouseLeave={e => e.currentTarget.style.background = "#fee8e8"}>
                🗑️ حذف
              </button>
            </div>
          ))}
        </div>
      )}

      {showAddModal && (
        <AddBookModal publisherId={publisherId}
          onClose={() => setShowAddModal(false)}
          onSuccess={() => { fetchBooks(); showMsg("✅ تم إضافة الكتاب بنجاح"); }} />
      )}
      {deleteTarget && (
        <DeleteConfirmModal book={deleteTarget} loading={deleteLoading}
          onConfirm={handleDelete} onClose={() => setDeleteTarget(null)} />
      )}
      {showBoothModal && (
        <BoothRequestModal
          publisherId={publisherId}
          onClose={() => setShowBoothModal(false)}
          onSuccess={() => showMsg("✅ تم إرسال طلب حجز الجناح — في انتظار موافقة الإدارة")}
        />
      )}
    </div>
  );
}