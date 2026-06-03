import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Toggle from "../components/Toggle";

export default function Settings() {
  const { currentUser, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState(true);
  const [arabic, setArabic] = useState(true);
  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState("success");
  const [editing, setEditing] = useState(null);
  const [editVal, setEditVal] = useState("");
  const [saving, setSaving] = useState(false);

  const showMsg = (m, type = "success") => {
    setMsg(m);
    setMsgType(type);
    setTimeout(() => setMsg(""), 3000);
  };

  const openEdit = (field, current) => {
    setEditing(field);
    setEditVal(current || "");
  };

  const saveEdit = async () => {
    if (!currentUser) return;
    if (!editVal.trim()) { showMsg("الحقل لا يمكن أن يكون فارغاً", "error"); return; }
    setSaving(true);
    try {
      const result = await updateProfile({ [editing]: editVal.trim() });
      if (result?.success === false) {
        showMsg(result.message || "حدث خطأ أثناء الحفظ", "error");
      } else {
        setEditing(null);
        showMsg("تم حفظ التغييرات ✅");
      }
    } catch (err) {
      showMsg(err.message || "حدث خطأ أثناء الحفظ", "error");
    }
    setSaving(false);
  };

  const handleLogout = async () => {
    try { await logout(); } catch (_) {}
    navigate("/");
  };

  const editLabels = {
    name: "الاسم الكامل",
    email: "البريد الإلكتروني",
  };

  return (
    <div className="page-container" style={{ maxWidth: 700 }}>
      <h1 className="page-title">الإعدادات</h1>

      {msg && (
        <div style={{
          background: msgType === "error" ? "#fee8e8" : "#e8f4e8",
          border: `1px solid ${msgType === "error" ? "#e05050" : "#4a6010"}`,
          borderRadius: 8, padding: "10px 14px", marginBottom: 16,
          fontSize: 14, color: msgType === "error" ? "#c03030" : "#2d5a10",
        }}>
          {msg}
        </div>
      )}

      {/* ── مودال التعديل ── */}
      {editing && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setEditing(null)}>
          <div className="modal-box" style={{ maxWidth: 400 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: "#2d3a10" }}>
                تعديل {editLabels[editing]}
              </h3>
              <button onClick={() => setEditing(null)} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer" }}>✕</button>
            </div>
            <div className="form-group">
              <label>{editLabels[editing]}</label>
              <input
                className="form-input"
                type={editing === "email" ? "email" : "text"}
                value={editVal}
                onChange={e => setEditVal(e.target.value)}
                placeholder={`أدخل ${editLabels[editing]}`}
                autoFocus
                onKeyDown={e => e.key === "Enter" && saveEdit()}
              />
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                className="btn-primary"
                style={{ flex: 1, opacity: saving ? 0.7 : 1 }}
                onClick={saveEdit}
                disabled={saving}
              >
                {saving ? "جاري الحفظ..." : "حفظ"}
              </button>
              <button className="btn-secondary" style={{ flex: 1 }} onClick={() => setEditing(null)}>
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── إعدادات الحساب ── */}
      <div className="settings-section">
        <div className="settings-section-title">⚙️ إعدادات الحساب</div>
        {[
          { label: "تغيير الاسم", field: "name", icon: "👤", current: currentUser?.name },
          { label: "تغيير البريد الإلكتروني", field: "email", icon: "📧", current: currentUser?.email },
        ].map(item => (
          <div key={item.field} className="setting-row">
            <div className="setting-row-left">
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{item.label}</div>
                {item.current && (
                  <div style={{ fontSize: 12, color: "#8a9050" }}>{item.current}</div>
                )}
              </div>
            </div>
            <button
              className="setting-btn"
              onClick={() => currentUser ? openEdit(item.field, item.current) : navigate("/login")}
            >
              تعديل
            </button>
          </div>
        ))}
      </div>

      {/* ── الإشعارات ── */}
      <div className="settings-section">
        <div className="settings-section-title">🔔 الإشعارات</div>
        <div className="setting-row">
          <div className="setting-row-left">
            <span style={{ fontSize: 18 }}>🔔</span>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>إشعارات الفعاليات</div>
              <div style={{ fontSize: 12, color: "#8a9050" }}>تلقي إشعارات بالفعاليات الجديدة</div>
            </div>
          </div>
          <Toggle
            isOn={notifications}
            onToggle={() => {
              setNotifications(!notifications);
              showMsg(notifications ? "تم إيقاف الإشعارات" : "تم تفعيل الإشعارات ✅");
            }}
            color="#556B2F"
          />
        </div>
        <div className="setting-row">
          <div className="setting-row-left">
            <span style={{ fontSize: 18 }}>📚</span>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>إشعارات الكتب الجديدة</div>
              <div style={{ fontSize: 12, color: "#8a9050" }}>إبلاغك عند إضافة كتب جديدة</div>
            </div>
          </div>
          <Toggle
            isOn={arabic}
            onToggle={() => {
              setArabic(!arabic);
              showMsg("تم تحديث الإعداد");
            }}
            color="#556B2F"
          />
        </div>
      </div>

      {/* ── المظهر (اللغة فقط) ── */}
      <div className="settings-section">
        <div className="settings-section-title">🎨 المظهر</div>
        <div className="setting-row">
          <div className="setting-row-left">
            <span style={{ fontSize: 18 }}>🌐</span>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>اللغة</div>
              <div style={{ fontSize: 12, color: "#8a9050" }}>العربية</div>
            </div>
          </div>
          <button
            className="setting-btn"
            onClick={() => showMsg("اللغة العربية هي اللغة الافتراضية")}
          >
            تغيير
          </button>
        </div>
      </div>

      {/* ── تسجيل الخروج ── */}
      {currentUser && (
        <div className="settings-section">
          <div className="settings-section-title">🚪 تسجيل الخروج</div>
          <div className="setting-row">
            <div className="setting-row-left">
              <span style={{ fontSize: 18 }}>👤</span>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{currentUser.name}</div>
                <div style={{ fontSize: 12, color: "#8a9050" }}>{currentUser.email}</div>
              </div>
            </div>
            <button
              style={{
                background: "#e05050", color: "white", border: "none",
                padding: "7px 16px", borderRadius: 8,
                fontFamily: "'Tajawal',sans-serif", fontSize: 13,
                fontWeight: 600, cursor: "pointer",
              }}
              onClick={handleLogout}
            >
              تسجيل الخروج
            </button>
          </div>
        </div>
      )}
    </div>
  );
}