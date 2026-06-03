import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useBooks } from "../context/BooksContext";
import { useNavigate, NavLink } from "react-router-dom";
import { dashboardAPI } from "../api";

export default function Admin() {
  const { currentUser, isAdmin } = useAuth();
  const { books } = useBooks();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [pendingBooths, setPendingBooths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (currentUser && isAdmin()) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [currentUser]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, pendingRes] = await Promise.all([
        dashboardAPI.getStats().catch(() => null),
        dashboardAPI.getPendingRequests().catch(() => null),
      ]);
      if (statsRes?.data) {
        setStats(statsRes.data.counters ?? statsRes.data);
      }
      if (pendingRes?.data) {
        setPendingBooths(pendingRes.data.pending_booth_reservations ?? []);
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

  const handleBoothRequest = async (boothId, action, publisherId) => {
    try {
      await dashboardAPI.handleRequest({
        target_type: "booth",
        target_id: boothId,
        action,
        publisher_id: publisherId,
      });
      setSuccess(`تم ${action === "approve" ? "تأكيد" : "إلغاء"} حجز الكشك ✅`);
      fetchData();
    } catch (e) {
      setError("تعذر معالجة الطلب: " + e.message);
    }
  };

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

      {error && <div style={{ marginBottom: 16, padding: "10px 16px", background: "#fee8e8", borderRadius: 10, color: "#c03030" }}>{error}</div>}
      {success && <div style={{ marginBottom: 16, padding: "10px 16px", background: "#e8f0d0", borderRadius: 10, color: "#4a6010" }}>{success}</div>}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 16, marginBottom: 32 }}>
        {[
          { label: "إجمالي الكتب",    value: stats?.total_books     ?? books.length, icon: "📚" },
          { label: "الناشرون",         value: stats?.total_publishers ?? "—",          icon: "🏢" },
          { label: "الفعاليات",         value: stats?.total_events     ?? "—",          icon: "🎪" },
          { label: "الزوار المسجلون",  value: stats?.total_visitors   ?? "—",          icon: "👥" },
          { label: "إجمالي الحجوزات", value: stats?.total_bookings   ?? "—",          icon: "🎫" },
          { label: "أكشاك معلّقة",    value: pendingBooths.length,                    icon: "⏳" },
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

      <div className="settings-section">
        <div className="settings-section-title">⏳ حجوزات الأكشاك المعلّقة ({pendingBooths.length})</div>
        {loading ? (
          <p style={{ color: "#a09070", fontSize: 14, textAlign: "center", padding: "20px 0" }}>جاري التحميل...</p>
        ) : pendingBooths.length === 0 ? (
          <p style={{ color: "#a09070", fontSize: 14, textAlign: "center", padding: "20px 0" }}>لا توجد حجوزات معلّقة</p>
        ) : pendingBooths.map(booth => (
          <div key={booth.id} className="request-card">
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#2d3a10" }}>
                🏪 {booth.location_description ?? `كشك #${booth.id}`}
              </div>
              {booth.publisher && (
                <div style={{ fontSize: 12, color: "#556B2F", marginTop: 4 }}>
                  🏢 {booth.publisher?.arabic_name ?? booth.publisher?.name}
                </div>
              )}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn-primary" style={{ padding: "8px 14px", fontSize: 13 }}
                onClick={() => handleBoothRequest(booth.id, "approve", booth.publisher_id)}>✅ تأكيد</button>
              <button className="btn-danger" style={{ padding: "8px 14px" }}
                onClick={() => handleBoothRequest(booth.id, "reject", booth.publisher_id)}>❌ إلغاء</button>
            </div>
          </div>
        ))}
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