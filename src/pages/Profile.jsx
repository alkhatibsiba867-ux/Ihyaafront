import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { notificationsAPI } from "../api";

const STORAGE_KEY_BOOKS   = "notif_books_enabled";
const STORAGE_KEY_EVENTS  = "notif_events_enabled";

export default function Profile() {
  const { currentUser, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing]         = useState(null);
  const [editValues, setEditValues]   = useState({});
  const [msg, setMsg]                 = useState("");
  const [activeTab, setActiveTab]     = useState("info"); // info | notifications

  // ── إعدادات الإشعارات ──
  const [booksNotif,  setBooksNotif]  = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY_BOOKS);
    return saved === null ? true : saved === "true";
  });
  const [eventsNotif, setEventsNotif] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY_EVENTS);
    return saved === null ? true : saved === "true";
  });

  const toggleBooksNotif = () => {
    const next = !booksNotif;
    setBooksNotif(next);
    localStorage.setItem(STORAGE_KEY_BOOKS, String(next));
  };

  const toggleEventsNotif = () => {
    const next = !eventsNotif;
    setEventsNotif(next);
    localStorage.setItem(STORAGE_KEY_EVENTS, String(next));
  };

  if (!currentUser) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div style={{ fontSize: 48, marginBottom: 16 }}>🔒</div>
          <p>يجب تسجيل الدخول أولاً</p>
          <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => navigate("/login")}>
            تسجيل الدخول
          </button>
        </div>
      </div>
    );
  }

  const startEdit = (field, value) => {
    setEditing(field);
    setEditValues({ ...editValues, [field]: value });
  };

  const saveEdit = (field) => {
    updateProfile({ [field]: editValues[field] });
    setEditing(null);
    setMsg("تم حفظ التغييرات بنجاح ✅");
    setTimeout(() => setMsg(""), 2500);
  };

  const roleName  = currentUser.role_info?.role_name?.toLowerCase() || "";
  const roleLabel = roleName === "admin" ? "مدير" : roleName === "publisher" ? "ناشر" : "زائر";
  const roleIcon  = roleName === "admin" ? "🛡️" : roleName === "publisher" ? "📚" : "👤";

  const fields = [
    { key: "name",  label: "الاسم الكامل",      icon: "👤", value: currentUser.name  },
    { key: "email", label: "البريد الإلكتروني", icon: "📧", value: currentUser.email },
  ];

  // مكوّن Toggle جميل
  function ToggleSwitch({ enabled, onToggle, label, icon, description }) {
    return (
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "16px 20px",
        background: enabled ? "#f0f7e0" : "#f9f9f9",
        borderRadius: 14,
        border: `1.5px solid ${enabled ? "#a0c060" : "#e0e0e0"}`,
        transition: "all 0.3s",
        marginBottom: 12,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 44, height: 44, borderRadius: "50%",
            background: enabled ? "#d8edaa" : "#efefef",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 22, transition: "all 0.3s",
          }}>
            {icon}
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#2d3a10" }}>{label}</div>
            <div style={{ fontSize: 12, color: "#7a8a50", marginTop: 2 }}>{description}</div>
          </div>
        </div>
        {/* زر التبديل */}
        <button
          onClick={onToggle}
          style={{
            width: 52, height: 28, borderRadius: 14, border: "none",
            background: enabled ? "#556B2F" : "#ccc",
            cursor: "pointer", position: "relative",
            transition: "all 0.3s", flexShrink: 0,
          }}
          title={enabled ? "إيقاف الإشعارات" : "تشغيل الإشعارات"}
        >
          <div style={{
            position: "absolute",
            top: 3, left: enabled ? "calc(100% - 25px)" : 3,
            width: 22, height: 22, borderRadius: "50%",
            background: "white",
            boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
            transition: "all 0.3s",
          }} />
        </button>
      </div>
    );
  }

  return (
    <div className="page-container" style={{ maxWidth: 720 }}>
      <h1 className="page-title">الملف الشخصي</h1>

      {msg && (
        <div style={{
          background: "#e8f4e8", border: "1px solid #4a6010",
          borderRadius: 8, padding: "10px 14px", marginBottom: 16,
          fontSize: 14, color: "#2d5a10",
        }}>
          {msg}
        </div>
      )}

      {/* ── بطاقة الأفاتار الرئيسية ── */}
      <div style={{
        background: "linear-gradient(135deg, #556B2F, #a0c060)",
        borderRadius: "20px 20px 0 0", padding: "28px 24px",
        textAlign: "center", position: "relative",
      }}>
        <div className="profile-avatar" style={{
          width: 72, height: 72, fontSize: 32,
          margin: "0 auto 12px", background: "rgba(255,255,255,0.25)",
          border: "3px solid rgba(255,255,255,0.5)",
        }}>
          {currentUser.name?.[0] || "👤"}
        </div>
        <h2 style={{ margin: "0 0 6px", fontSize: 20, fontWeight: 800, color: "white" }}>
          {currentUser.name}
        </h2>
        <div style={{
          background: "rgba(255,255,255,0.2)", borderRadius: 20,
          padding: "3px 14px", display: "inline-block",
        }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: "white" }}>
            {roleIcon} {roleLabel}
          </span>
        </div>
        {roleName === "publisher" && (
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.8)", marginTop: 6 }}>
            معرّف الناشر: {currentUser.publisher_id}
          </div>
        )}
      </div>

      {/* ── تبويبات ── */}
      <div style={{
        display: "flex", background: "#f0f4e8",
        borderBottom: "2px solid #d0dca0",
      }}>
        {[
          { key: "info",          label: "معلوماتي",         icon: "👤" },
          { key: "notifications", label: "إعدادات الإشعارات", icon: "🔔" },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              flex: 1, padding: "13px 8px", border: "none", cursor: "pointer",
              fontFamily: "'Tajawal', sans-serif", fontSize: 14, fontWeight: 700,
              background: activeTab === tab.key ? "white" : "transparent",
              color: activeTab === tab.key ? "#556B2F" : "#7a8a50",
              borderBottom: activeTab === tab.key ? "2px solid #556B2F" : "2px solid transparent",
              marginBottom: -2, transition: "all 0.2s", position: "relative",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
            }}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ── محتوى التبويب ── */}
      <div style={{
        background: "white", borderRadius: "0 0 20px 20px",
        boxShadow: "0 4px 20px rgba(74,96,16,0.10)", padding: 24,
      }}>

        {/* ── تبويب المعلومات ── */}
        {activeTab === "info" && (
          <>
            {fields.map(f => (
              <div key={f.key} className="setting-row" style={{ marginBottom: 12 }}>
                <div className="setting-row-left">
                  <span style={{ fontSize: 16 }}>{f.icon}</span>
                  <div>
                    <div style={{ fontSize: 11, color: "#8a9050", fontWeight: 600 }}>{f.label}</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#2d3a10" }}>
                      {f.value || "غير محدد"}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {currentUser.created_at && (
              <div className="setting-row" style={{ marginBottom: 12 }}>
                <div className="setting-row-left">
                  <span style={{ fontSize: 16 }}>📅</span>
                  <div>
                    <div style={{ fontSize: 11, color: "#8a9050", fontWeight: 600 }}>تاريخ التسجيل</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#2d3a10" }}>
                      {new Date(currentUser.created_at).toLocaleDateString("ar")}
                    </div>
                  </div>
                </div>
                <span style={{ fontSize: 12, color: "#a09070" }}>غير قابل للتعديل</span>
              </div>
            )}

            <button
              className="btn-danger"
              style={{ width: "100%", marginTop: 20, padding: "12px" }}
              onClick={() => { logout(); navigate("/"); }}
            >
              تسجيل الخروج
            </button>
          </>
        )}

        {/* ── تبويب إعدادات الإشعارات ── */}
        {activeTab === "notifications" && (
          <>
            <div style={{ marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: "#2d3a10", marginBottom: 6 }}>
                إعدادات الإشعارات
              </h3>
              <p style={{ fontSize: 13, color: "#7a8a50", margin: 0 }}>
                تحكم في الإشعارات التي تصلك — عند تعطيل الإشعارات لن تظهر أي تنبيهات من ذلك النوع.
              </p>
            </div>

            <ToggleSwitch
              enabled={booksNotif}
              onToggle={toggleBooksNotif}
              icon="📚"
              label="إشعارات الكتب المنشورة"
              description={booksNotif ? "ستصلك إشعارات عند إضافة كتب جديدة" : "إشعارات الكتب معطّلة حالياً"}
            />

            <ToggleSwitch
              enabled={eventsNotif}
              onToggle={toggleEventsNotif}
              icon="🎪"
              label="إشعارات الفعاليات المضافة"
              description={eventsNotif ? "ستصلك إشعارات عند إضافة فعاليات جديدة" : "إشعارات الفعاليات معطّلة حالياً"}
            />

            {/* ملاحظة حالة الإشعارات */}
            <div style={{
              marginTop: 20, padding: "14px 18px",
              background: (!booksNotif && !eventsNotif) ? "#fff0f0" : "#f0f7e0",
              borderRadius: 12,
              border: `1px solid ${(!booksNotif && !eventsNotif) ? "#f0c0c0" : "#a0c060"}`,
              fontSize: 13, color: (!booksNotif && !eventsNotif) ? "#c03030" : "#4a6010",
              display: "flex", alignItems: "center", gap: 10,
            }}>
              <span style={{ fontSize: 20 }}>
                {(!booksNotif && !eventsNotif) ? "🔕" : "🔔"}
              </span>
              <span>
                {!booksNotif && !eventsNotif
                  ? "جميع الإشعارات معطّلة — لن تصلك أي تنبيهات"
                  : `الإشعارات الفعّالة: ${[booksNotif && "الكتب", eventsNotif && "الفعاليات"].filter(Boolean).join(" و ")}`}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}