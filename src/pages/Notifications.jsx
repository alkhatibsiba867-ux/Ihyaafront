import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { notificationsAPI } from "../api";

export default function Notifications() {
  const { currentUser } = useAuth();
  const navigate        = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [marking, setMarking]   = useState(false);
  const [filter, setFilter]     = useState("all"); // all | unread | read

  // ── جلب الإشعارات من API عند التحميل ──
  useEffect(() => {
    if (!currentUser) { setLoading(false); return; }
    notificationsAPI.getAll()
      .then(res => {
        const raw = res?.data ?? res ?? [];
        setNotifications(Array.isArray(raw) ? raw : []);
      })
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false));
  }, [currentUser]);

  // ── تعليم إشعار واحد كمقروء ──
  const markRead = async (id) => {
    try {
      await notificationsAPI.markRead(id);
      setNotifications(prev =>
        prev.map(n => n.id === id ? { ...n, current_status: "read" } : n)
      );
    } catch (_) {}
  };

  // ── تعليم جميع الإشعارات كمقروءة ──
  const markAllRead = async () => {
    setMarking(true);
    try {
      await notificationsAPI.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, current_status: "read" })));
    } catch (_) {}
    setMarking(false);
  };

  // ── حالة: غير مسجل ──
  if (!currentUser) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div style={{ fontSize: 48, marginBottom: 16 }}>🔒</div>
          <p>يجب تسجيل الدخول لعرض الإشعارات</p>
          <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => navigate("/login")}>
            تسجيل الدخول
          </button>
        </div>
      </div>
    );
  }

  // ── حالة: تحميل ──
  if (loading) {
    return (
      <div className="page-container" style={{ textAlign: "center", padding: 60, color: "#7a8a50" }}>
        جاري تحميل الإشعارات...
      </div>
    );
  }

  const unreadCount = notifications.filter(n => n.current_status === "unread").length;
  const readCount   = notifications.length - unreadCount;

  // ── تطبيق الفلتر ──
  const filtered = notifications.filter(n => {
    if (filter === "unread") return n.current_status === "unread";
    if (filter === "read")   return n.current_status === "read";
    return true;
  });

  return (
    <div className="page-container" style={{ maxWidth: 700 }}>

      {/* ── الهيدر ── */}
      <div style={{
        display: "flex", alignItems: "center",
        justifyContent: "space-between", marginBottom: 20,
      }}>
        <h1 className="page-title" style={{ margin: 0 }}>
          الإشعارات{" "}
          {unreadCount > 0 && (
            <span style={{
              background: "#e05050", color: "white",
              borderRadius: 20, padding: "2px 10px", fontSize: 14,
            }}>
              {unreadCount}
            </span>
          )}
        </h1>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            disabled={marking}
            style={{
              padding: "8px 16px", borderRadius: 8, border: "none",
              background: "#e8f0d0", color: "#4a6010",
              fontSize: 13, fontWeight: 600, cursor: "pointer",
              fontFamily: "'Tajawal', sans-serif",
              opacity: marking ? 0.6 : 1,
            }}
          >
            {marking ? "جاري التعليم..." : "✓ تعليم الكل مقروء"}
          </button>
        )}
      </div>

      {/* ── تبويبات الفلتر ── */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {[
          { key: "all",    label: `الكل (${notifications.length})` },
          { key: "unread", label: `غير مقروء (${unreadCount})` },
          { key: "read",   label: `مقروء (${readCount})` },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            style={{
              padding: "7px 16px", borderRadius: 20, border: "none",
              background: filter === tab.key ? "#556B2F" : "#e8f0d0",
              color: filter === tab.key ? "white" : "#4a6010",
              fontSize: 13, fontWeight: 600, cursor: "pointer",
              fontFamily: "'Tajawal', sans-serif",
              transition: "all 0.2s",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── قائمة الإشعارات ── */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: 48, marginBottom: 16 }}>🔔</div>
          <p>
            {filter === "unread"
              ? "لا توجد إشعارات غير مقروءة"
              : filter === "read"
              ? "لا توجد إشعارات مقروءة"
              : "لا توجد إشعارات حالياً"}
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map(n => (
            <div
              key={n.id}
              style={{
                background: n.current_status === "unread"
                  ? "rgba(232,240,208,0.80)"
                  : "rgba(255,255,255,0.88)",
                borderRadius: 12, padding: "14px 18px",
                display: "flex", justifyContent: "space-between",
                alignItems: "flex-start", gap: 12,
                boxShadow: "0 2px 8px rgba(74,96,16,0.08)",
                border: n.current_status === "unread"
                  ? "1px solid #a0c060"
                  : "1px solid rgba(74,96,16,0.08)",
                transition: "all 0.3s",
              }}
            >
              <div style={{ flex: 1 }}>
                {/* شارة "جديد" */}
                {n.current_status === "unread" && (
                  <span style={{
                    background: "#556B2F", color: "white", borderRadius: 6,
                    padding: "1px 8px", fontSize: 11, fontWeight: 700,
                    marginBottom: 6, display: "inline-block",
                  }}>
                    جديد
                  </span>
                )}
                {/* نص الإشعار — الحقل هو content قادم من NotificationResource */}
                <p style={{ fontSize: 14, color: "#2d3a10", margin: 0, lineHeight: 1.7 }}>
                  {n.content}
                </p>
                {/* التاريخ — الحقل هو sent_at قادم من NotificationResource */}
                <div style={{ fontSize: 11, color: "#a09070", marginTop: 6 }}>
                  🕐 {n.sent_at ? new Date(n.sent_at).toLocaleString("ar-SA") : "—"}
                </div>
              </div>

              {/* زر "قراءة" يظهر فقط للإشعارات غير المقروءة */}
              {n.current_status === "unread" && (
                <button
                  onClick={() => markRead(n.id)}
                  style={{
                    padding: "6px 12px", borderRadius: 7, border: "none",
                    background: "#e8f0d0", color: "#4a6010",
                    fontSize: 12, fontWeight: 600, cursor: "pointer",
                    fontFamily: "'Tajawal', sans-serif", flexShrink: 0,
                  }}
                >
                  ✓ قراءة
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}