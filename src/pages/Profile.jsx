import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { currentUser, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(null);
  const [editValues, setEditValues] = useState({});
  const [msg, setMsg] = useState("");

  if (!currentUser) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div style={{ fontSize: 48, marginBottom: 16 }}>🔒</div>
          <p>يجب تسجيل الدخول أولاً</p>
          <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => navigate("/login")}>تسجيل الدخول</button>
        </div>
      </div>
    );
  }

  const startEdit = (field, value) => {
    setEditing(field);
    setEditValues({ ...editValues, [field]: value });
  };

  const saveEdit = (field) => {
    // Matches Laravel: PUT /v1/users/profile/{user} { name, email, contact_info, password }
    updateProfile({ [field]: editValues[field] });
    setEditing(null);
    setMsg("تم حفظ التغييرات بنجاح ✅");
    setTimeout(() => setMsg(""), 2500);
  };

  // role_info.role_name — matches Laravel UserResource: role_info{ role_name }
  const roleName = currentUser.role_info?.role_name?.toLowerCase() || "";
  const roleLabel = roleName === "admin" ? "مدير" : roleName === "publisher" ? "ناشر" : "زائر";
  const roleIcon = roleName === "admin" ? "🛡️" : roleName === "publisher" ? "📚" : "👤";

  // Fields matching Laravel UserResource: name, email, contact_info
  const fields = [
    { key: "name", label: "الاسم الكامل", value: currentUser.name },
    { key: "email", label: "البريد الإلكتروني", value: currentUser.email },
    { key: "contact_info", label: "معلومات التواصل", value: currentUser.contact_info },
  ];

  return (
    <div className="page-container" style={{ maxWidth: 700 }}>
      <h1 className="page-title">الملف الشخصي</h1>

      {msg && <div style={{ background: "#e8f4e8", border: "1px solid #4a6010", borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 14, color: "#2d5a10" }}>{msg}</div>}

      <div className="profile-card">
        {/* Avatar */}
        <div style={{ textAlign: "center", marginBottom: 28, borderBottom: "1px solid #e8e0d0", paddingBottom: 24 }}>
          <div className="profile-avatar">{currentUser.name?.[0] || "👤"}</div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: "#2d3a10" }}>{currentUser.name}</h2>
          <div style={{ background: "#e8f0d0", borderRadius: 20, padding: "4px 16px", display: "inline-block", marginTop: 8 }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: "#4a6010" }}>{roleIcon} {roleLabel}</span>
          </div>
          {/* publisher_id — matches Laravel UserResource indirectly via publisher relationship */}
          {roleName === "publisher" && (
            <div style={{ fontSize: 13, color: "#7a8a50", marginTop: 6 }}>معرّف الناشر: {currentUser.publisher_id}</div>
          )}
        </div>

        {/* Editable Fields — name, email, contact_info matching Laravel UserResource */}
        {fields.map(f => (
          <div key={f.key} className="setting-row" style={{ marginBottom: 12 }}>
            <div className="setting-row-left">
              <span style={{ fontSize: 16 }}>{f.key === "name" ? "👤" : f.key === "email" ? "📧" : "📞"}</span>
              <div>
                <div style={{ fontSize: 11, color: "#8a9050", fontWeight: 600 }}>{f.label}</div>
                {editing === f.key ? (
                  <input
                    className="form-input"
                    value={editValues[f.key] || ""}
                    onChange={e => setEditValues({ ...editValues, [f.key]: e.target.value })}
                    style={{ padding: "4px 10px", fontSize: 13, marginTop: 4, height: "auto" }}
                    autoFocus
                    onKeyDown={e => e.key === "Enter" && saveEdit(f.key)}
                  />
                ) : (
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#2d3a10" }}>{f.value || "غير محدد"}</div>
                )}
              </div>
            </div>
            {editing === f.key ? (
              <div style={{ display: "flex", gap: 6 }}>
                <button className="setting-btn" onClick={() => saveEdit(f.key)}>حفظ</button>
                <button className="btn-secondary" onClick={() => setEditing(null)} style={{ padding: "7px 12px" }}>إلغاء</button>
              </div>
            ) : (
              <button className="setting-btn" onClick={() => startEdit(f.key, f.value)}>تعديل</button>
            )}
          </div>
        ))}

        {/* Non-editable: created_at — matches Laravel UserResource: created_at */}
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
      </div>
    </div>
  );
}
