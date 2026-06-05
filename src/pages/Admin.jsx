import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useBooks } from "../context/BooksContext";
import { useNavigate, NavLink } from "react-router-dom";
import { dashboardAPI, boothsAPI } from "../api";

export default function Admin() {
  const { currentUser, isAdmin } = useAuth();
  const {
    books,
    publisherRequests,
    approvePublisherRequest,
    rejectPublisherRequest,
    fetchPublisherRequestsIfAdmin,
    updateBoothStatus,
  } = useBooks();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [pendingBooths, setPendingBooths] = useState([]);
  const [localPublisherRequests, setLocalPublisherRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  // ✅ لتتبع أي كشك يتم معالجته حالياً
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    if (currentUser && isAdmin()) {
      fetchData();
      fetchPublisherRequestsIfAdmin();
    } else {
      setLoading(false);
    }
  }, [currentUser]);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const [statsRes, pendingRes] = await Promise.all([
        dashboardAPI.getStats().catch(() => null),
        dashboardAPI.getPendingRequests().catch(() => null),
      ]);
      if (statsRes?.data) {
        setStats(statsRes.data.counters ?? statsRes.data);
      }
      if (pendingRes?.data) {
        // ✅ جلب طلبات الأجنحة المعلّقة (booking_status = pending فقط)
        const rawBooths = pendingRes.data.pending_booth_reservations ?? [];
        setPendingBooths(Array.isArray(rawBooths) ? rawBooths : []);

        // ✅ جلب طلبات الناشرين من نفس الـ response إن كانت فارغة من BooksContext
        const rawPublishers = pendingRes.data.pending_publishers_upgrades ?? [];
        if (Array.isArray(rawPublishers) && rawPublishers.length > 0) {
          // دمج مع ما هو موجود في BooksContext دون تكرار
          const existingIds = new Set((publisherRequests || []).map(r => r.id));
          const newOnes = rawPublishers.filter(r => !existingIds.has(r.id));
          if (newOnes.length > 0) {
            // نستخدم setter المتاح من Context إن وُجد، أو نُخزّن محلياً
            setLocalPublisherRequests(prev => {
              const prevIds = new Set(prev.map(r => r.id));
              return [...prev, ...newOnes.filter(r => !prevIds.has(r.id))];
            });
          }
        }
      }
    } catch (e) {
      setError("تعذر تحميل البيانات: " + e.message);
    }
    setLoading(false);
  };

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

  // ✅ تأكيد أو رفض حجز كشك عبر dashboard/handle-request
  const handleBoothRequest = async (booth, action) => {
    const boothId     = booth.id;
    const publisherId = booth.publisher_id ?? booth.publisher?.id ?? null;
    const newStatus   = action === "approve" ? "approved" : "rejected";

    setProcessingId(boothId);
    setError("");
    setSuccess("");

    // ✅ الطريقة الأساسية: dashboard handle-request (يُحدّث booking_status بشكل صحيح)
    let saved = false;
    try {
      await dashboardAPI.handleRequest({
        target_type: "booth",
        target_id:   boothId,
        action,
        ...(publisherId ? { publisher_id: publisherId } : {}),
      });
      saved = true;
    } catch (_) {}

    // الطريقة الاحتياطية: boothsAPI.update مع booking_status
    if (!saved) {
      try {
        await boothsAPI.update(boothId, {
          booking_status: newStatus,
          ...(publisherId && action === "approve" ? { publisher_id: publisherId } : {}),
          ...(action === "reject" ? { publisher_id: null } : {}),
        });
        saved = true;
      } catch (e) {
        setProcessingId(null);
        setError(
          `تعذر ${action === "approve" ? "تأكيد" : "رفض"} الطلب: ` +
          (e.message || "خطأ غير متوقع")
        );
        return;
      }
    }

    // إزالة الكشك من القائمة المحلية فوراً + تحديث الخريطة
    setPendingBooths(prev => prev.filter(b => b.id !== boothId));
    updateBoothStatus(boothId, newStatus);  // ✅ ينعكس فوراً على الخريطة

    setSuccess(
      action === "approve"
        ? `✅ تم تأكيد حجز الكشك #${booth.booth_number ?? boothId} بنجاح`
        : `❌ تم رفض طلب حجز الكشك #${booth.booth_number ?? boothId}`
    );

    setProcessingId(null);
  };

  // ✅ الأدمن يوافق على طلب حساب ناشر
  const handlePublisherApprove = async (id) => {
    setError("");
    const res = await approvePublisherRequest(id);
    if (res?.success) {
      setLocalPublisherRequests(prev => prev.filter(r => r.id !== id));
      setSuccess("✅ تم قبول طلب الناشر وتفعيل الحساب");
    } else {
      setError("تعذر قبول الطلب");
    }
  };

  // ✅ الأدمن يرفض طلب حساب ناشر
  const handlePublisherReject = async (id) => {
    setError("");
    const res = await rejectPublisherRequest(id);
    if (res?.success) {
      setLocalPublisherRequests(prev => prev.filter(r => r.id !== id));
      setSuccess("❌ تم رفض طلب الناشر");
    } else {
      setError("تعذر رفض الطلب");
    }
  };

  // ✅ دمج طلبات الناشرين من BooksContext + المحلية (من pending-requests)
  const allPublisherReqs = [
    ...(publisherRequests || []),
    ...localPublisherRequests.filter(
      lr => !(publisherRequests || []).some(pr => pr.id === lr.id)
    ),
  ];
  const pendingPublisherReqs = allPublisherReqs.filter(
    r => !r.status || r.status === "pending"
  );

  const quickLinks = [
    { label: "إدارة المستخدمين", icon: "👥", path: "/admin/users" },
    { label: "إدارة القاعات",    icon: "🏛️", path: "/halls" },
    { label: "إصدارات المعرض",  icon: "📅", path: "/fair-editions" },
  ];

  return (
    <div className="page-container">
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
        <h1 className="page-title" style={{ margin: 0 }}>لوحة المدير</h1>
        <span className="admin-badge">🛡️ مدير</span>
      </div>

      {error && (
        <div style={{ marginBottom: 16, padding: "10px 16px", background: "#fee8e8", borderRadius: 10, color: "#c03030", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>{error}</span>
          <button onClick={() => setError("")} style={{ background: "none", border: "none", cursor: "pointer", color: "#c03030", fontSize: 18, lineHeight: 1 }}>✕</button>
        </div>
      )}
      {success && (
        <div style={{ marginBottom: 16, padding: "10px 16px", background: "#e8f0d0", borderRadius: 10, color: "#4a6010", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>{success}</span>
          <button onClick={() => setSuccess("")} style={{ background: "none", border: "none", cursor: "pointer", color: "#4a6010", fontSize: 18, lineHeight: 1 }}>✕</button>
        </div>
      )}

      {/* إحصائيات */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 16, marginBottom: 32 }}>
        {[
          { label: "إجمالي الكتب",    value: stats?.total_books     ?? books.length, icon: "📚" },
          { label: "الناشرون",         value: stats?.total_publishers ?? "—",          icon: "🏢" },
          { label: "الفعاليات",         value: stats?.total_events     ?? "—",          icon: "🎪" },
          { label: "الزوار المسجلون",  value: stats?.total_visitors   ?? "—",          icon: "👥" },
          { label: "إجمالي الحجوزات", value: stats?.total_bookings   ?? "—",          icon: "🎫" },
          { label: "أكشاك معلّقة",    value: pendingBooths.length,                    icon: "⏳" },
          { label: "طلبات ناشرين",    value: pendingPublisherReqs.length,              icon: "📨" },
        ].map((s, i) => (
          <div key={i} style={{
            background: "rgba(255,255,255,0.88)", borderRadius: 14,
            padding: "20px", textAlign: "center",
            boxShadow: "0 2px 12px rgba(74,96,16,0.10)",
          }}>
            <div style={{ fontSize: 28, marginBottom: 6 }}>{s.icon}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: "#556B2F" }}>{s.value}</div>
            <div style={{ fontSize: 13, color: "#7a8a50" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* روابط سريعة */}
      <div className="settings-section" style={{ marginBottom: 32 }}>
        <div className="settings-section-title">🔗 روابط سريعة</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 12 }}>
          {quickLinks.map(link => (
            <NavLink key={link.path} to={link.path} style={{ textDecoration: "none" }}>
              <div style={{
                background: "#f0f4e8", borderRadius: 12, padding: "14px 16px",
                display: "flex", alignItems: "center", gap: 10,
                cursor: "pointer", border: "1.5px solid rgba(74,96,16,0.12)",
              }}
                onMouseEnter={e => e.currentTarget.style.background = "#e8f0d0"}
                onMouseLeave={e => e.currentTarget.style.background = "#f0f4e8"}
              >
                <span style={{ fontSize: 22 }}>{link.icon}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#2d3a10" }}>{link.label}</span>
              </div>
            </NavLink>
          ))}
        </div>
      </div>

      {/* ✅ حجوزات الأكشاك المعلّقة — مُصلحة */}
      <div className="settings-section" style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <div className="settings-section-title" style={{ margin: 0 }}>
            ⏳ حجوزات الأكشاك المعلّقة ({pendingBooths.length})
          </div>
          <button
            onClick={fetchData}
            style={{
              background: "#f0f4e8", border: "1.5px solid rgba(74,96,16,0.2)",
              borderRadius: 8, padding: "6px 14px", fontSize: 12,
              color: "#4a6010", cursor: "pointer", fontFamily: "'Tajawal', sans-serif",
            }}
          >
            🔄 تحديث
          </button>
        </div>

        {loading ? (
          <p style={{ color: "#a09070", fontSize: 14, textAlign: "center", padding: "20px 0" }}>جاري التحميل...</p>
        ) : pendingBooths.length === 0 ? (
          <p style={{ color: "#a09070", fontSize: 14, textAlign: "center", padding: "20px 0" }}>لا توجد حجوزات معلّقة</p>
        ) : (
          pendingBooths.map(booth => {
            const isProcessing = processingId === booth.id;
            const publisherName = booth.publisher?.arabic_name ?? booth.publisher?.name ?? null;
            const boothLabel = booth.booth_number
              ? `كشك رقم ${booth.booth_number}`
              : booth.location_description ?? `كشك #${booth.id}`;

            return (
              <div key={booth.id} className="request-card" style={{
                opacity: isProcessing ? 0.6 : 1,
                transition: "opacity 0.2s",
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#2d3a10" }}>
                    🏪 {boothLabel}
                  </div>
                  {publisherName && (
                    <div style={{ fontSize: 13, color: "#556B2F", marginTop: 4 }}>
                      🏢 {publisherName}
                    </div>
                  )}
                  {booth.location_description && booth.booth_number && (
                    <div style={{ fontSize: 12, color: "#888", marginTop: 2 }}>
                      📍 {booth.location_description}
                    </div>
                  )}
                  <div style={{ fontSize: 11, color: "#bbb", marginTop: 4 }}>
                    {booth.created_at ? new Date(booth.created_at).toLocaleDateString("ar-SA") : ""}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  {isProcessing ? (
                    <span style={{ fontSize: 13, color: "#7a8a50" }}>جاري المعالجة...</span>
                  ) : (
                    <>
                      <button
                        className="btn-primary"
                        style={{ padding: "8px 16px", fontSize: 13 }}
                        onClick={() => handleBoothRequest(booth, "approve")}
                      >
                        ✅ تأكيد
                      </button>
                      <button
                        className="btn-danger"
                        style={{ padding: "8px 16px", fontSize: 13 }}
                        onClick={() => handleBoothRequest(booth, "reject")}
                      >
                        ❌ رفض
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ✅ طلبات حسابات الناشرين */}
      <div className="settings-section" style={{ marginBottom: 32 }}>
        <div className="settings-section-title">
          📨 طلبات تسجيل الناشرين ({pendingPublisherReqs.length})
        </div>
        {pendingPublisherReqs.length === 0 ? (
          <p style={{ color: "#a09070", fontSize: 14, textAlign: "center", padding: "20px 0" }}>
            لا توجد طلبات ناشرين معلّقة
          </p>
        ) : (
          pendingPublisherReqs.map(req => (
            <div key={req.id} className="request-card" style={{
              background: "#fffdf0", border: "1.5px solid #e8d080",
              borderRadius: 12, padding: "16px 20px", marginBottom: 12,
              display: "flex", alignItems: "flex-start", gap: 16,
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#2d3a10", marginBottom: 4 }}>
                  📚 {req.publisher_name || req.name}
                </div>
                <div style={{ fontSize: 13, color: "#556B2F", marginBottom: 2 }}>
                  👤 {req.name}
                </div>
                <div style={{ fontSize: 12, color: "#888", marginBottom: 2 }}>
                  📧 {req.email}
                </div>
                {req.address && (
                  <div style={{ fontSize: 12, color: "#888" }}>
                    📍 {req.address}
                  </div>
                )}
                <div style={{ fontSize: 11, color: "#bbb", marginTop: 6 }}>
                  {req.created_at ? new Date(req.created_at).toLocaleDateString("ar-SA") : ""}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 100 }}>
                <button
                  className="btn-primary"
                  style={{ padding: "8px 16px", fontSize: 13 }}
                  onClick={() => handlePublisherApprove(req.id)}
                >
                  ✅ قبول
                </button>
                <button
                  className="btn-danger"
                  style={{ padding: "8px 16px", fontSize: 13 }}
                  onClick={() => handlePublisherReject(req.id)}
                >
                  ❌ رفض
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {stats?.reports?.top_rated_books?.length > 0 && (
        <div className="settings-section" style={{ marginTop: 24 }}>
          <div className="settings-section-title">📚 أعلى الكتب تقييماً</div>
          {stats.reports.top_rated_books.map((book, i) => (
            <div key={book.id} style={{
              display: "flex", alignItems: "center", gap: 12, padding: "10px 0",
              borderBottom: "1px solid rgba(74,96,16,0.08)",
            }}>
              <span style={{ fontSize: 20 }}>{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: "#2d3a10" }}>{book.title}</div>
                <div style={{ fontSize: 12, color: "#7a8a50" }}>{book.publisher_name}</div>
              </div>
              <div style={{ fontSize: 13, color: "#e8a020", fontWeight: 700 }}>★ {book.average_rating}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}