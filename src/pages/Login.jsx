// src/pages/Login.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  // ✅ حالة جديدة: الناشر غير معتمد
  const [notApproved, setNotApproved] = useState(false);

  if (currentUser) {
    const roleName = currentUser.role_info?.role_name?.toLowerCase() || "";
    return (
      <div className="login-page">
        <div className="login-card" style={{ textAlign: "center" }}>
          <div className="profile-avatar" style={{ margin: "0 auto 16px" }}>👤</div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "#2d3a10", marginBottom: 8 }}>
            مرحباً، {currentUser.name}
          </h2>
          <div style={{ background: "#e8f0d0", borderRadius: 20, padding: "4px 14px", display: "inline-block", marginBottom: 20 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#4a6010" }}>
              {roleName === "admin" ? "🛡️ مدير" : roleName === "publisher" ? "📚 ناشر" : "👤 زائر"}
            </span>
          </div>
          <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            <button className="btn-primary" onClick={() => navigate("/profile")}>الملف الشخصي</button>
            <button className="btn-danger" onClick={() => { logout(); navigate("/"); }}>تسجيل الخروج</button>
          </div>
        </div>
      </div>
    );
  }

  // ✅ شاشة: الناشر ينتظر موافقة الأدمن
  if (notApproved) {
    return (
      <div className="login-page">
        <div className="login-card" style={{ textAlign: "center" }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>⏳</div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "#2d3a10", marginBottom: 12 }}>
            حسابك قيد المراجعة
          </h2>
          <p style={{
            fontSize: 14, color: "#a07010", lineHeight: 1.8,
            background: "#fffbe8", border: "1px solid #e0c050",
            borderRadius: 12, padding: "16px 20px", marginBottom: 24,
          }}>
            ⚠️ لم تتم الموافقة على حسابك بعد. يرجى الانتظار حتى يقوم المدير بتفعيل حسابك.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            <button
              className="btn-primary"
              style={{ padding: "10px 24px" }}
              onClick={() => setNotApproved(false)}
            >
              إعادة المحاولة
            </button>
            <Link to="/">
              <button style={{
                padding: "10px 24px", borderRadius: 10,
                border: "1.5px solid #c0c8a0", background: "#fafaf8",
                fontFamily: "'Tajawal', sans-serif", fontSize: 14,
                color: "#556B2F", cursor: "pointer",
              }}>
                الصفحة الرئيسية
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleLogin = async () => {
    if (!form.email || !form.password) {
      setError("يرجى إدخال البريد الإلكتروني وكلمة المرور");
      return;
    }
    setLoading(true);
    setError("");
    setNotApproved(false);

    const result = await login(form.email, form.password);
    setLoading(false);

    if (result.success) {
      const roleName = result.user.role_info?.role_name?.toLowerCase() || "";
      navigate(roleName === "admin" ? "/admin" : "/");
    } else if (result.notApproved) {
      // ✅ الناشر غير معتمد — اعرض شاشة الانتظار
      setNotApproved(true);
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: "#2d3a10" }}>تسجيل الدخول</h2>
          <p style={{ fontSize: 13, color: "#888", marginTop: 6 }}>أهلاً بك في معرض إحياء للكتاب</p>
        </div>

        <div className="form-group">
          <label>البريد الإلكتروني</label>
          <input
            className="form-input"
            type="email"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
            placeholder="أدخل بريدك الإلكتروني"
            onKeyDown={e => e.key === "Enter" && handleLogin()}
          />
        </div>

        <div className="form-group">
          <label>كلمة المرور</label>
          <input
            className="form-input"
            type="password"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            placeholder="أدخل كلمة المرور"
            onKeyDown={e => e.key === "Enter" && handleLogin()}
          />
        </div>

        {error && (
          <div style={{ background: "#fee8e8", border: "1px solid #e05050", borderRadius: 8, padding: "10px 14px", marginBottom: 14, fontSize: 13, color: "#c03030" }}>
            {error}
          </div>
        )}

        <button
          className="btn-primary"
          style={{ width: "100%", fontSize: 15, padding: "12px", opacity: loading ? 0.7 : 1 }}
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? "جاري الدخول..." : "دخول"}
        </button>

        <div style={{ textAlign: "center", marginTop: 20, fontSize: 14, color: "#666" }}>
          ليس لديك حساب؟{" "}
          <Link to="/register" style={{ color: "#4a6010", fontWeight: 700, textDecoration: "none" }}>
            إنشاء حساب جديد
          </Link>
        </div>
      </div>
    </div>
  );
}