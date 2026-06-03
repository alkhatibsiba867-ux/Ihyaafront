import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "visitor",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!form.name || !form.email || !form.password || !form.confirmPassword) {
      setError("يرجى تعبئة جميع الحقول");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("كلمة المرور وتأكيدها غير متطابقتين");
      return;
    }
    if (form.password.length < 8) {
      setError("كلمة المرور يجب أن تكون 8 أحرف على الأقل");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const endpoint = form.role === "publisher"
        ? "http://localhost:8000/api/v1/register"
        : "http://localhost:8000/api/v1/register/visitor";

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          password_confirmation: form.confirmPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        // Laravel validation errors
        if (data.errors) {
          const firstError = Object.values(data.errors)[0]?.[0];
          throw new Error(firstError || data.message || "حدث خطأ أثناء التسجيل");
        }
        throw new Error(data.message || "حدث خطأ أثناء التسجيل");
      }

      localStorage.setItem("token", data.access_token);
      localStorage.setItem("user", JSON.stringify(data.data));
      navigate("/");
      window.location.reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: "#2d3a10" }}>إنشاء حساب جديد</h2>
          <p style={{ fontSize: 13, color: "#888", marginTop: 6 }}>انضم إلى مجتمع معرض إحياء للكتاب</p>
        </div>

        <div className="form-group">
          <label>الاسم الكامل</label>
          <input
            className="form-input"
            type="text"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            placeholder="أدخل اسمك الكامل"
          />
        </div>

        <div className="form-group">
          <label>البريد الإلكتروني</label>
          <input
            className="form-input"
            type="email"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
            placeholder="أدخل بريدك الإلكتروني"
          />
        </div>

        <div className="form-group">
          <label>كلمة المرور</label>
          <input
            className="form-input"
            type="password"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            placeholder="8 أحرف على الأقل"
          />
        </div>

        <div className="form-group">
          <label>تأكيد كلمة المرور</label>
          <input
            className="form-input"
            type="password"
            value={form.confirmPassword}
            onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
            placeholder="أعد إدخال كلمة المرور"
            onKeyDown={e => e.key === "Enter" && handleRegister()}
          />
        </div>

        <div className="form-group">
          <label>نوع الحساب</label>
          <div style={{ display: "flex", gap: 12, marginTop: 6 }}>
            <button
              type="button"
              onClick={() => setForm({ ...form, role: "visitor" })}
              style={{
                flex: 1,
                padding: "12px 8px",
                borderRadius: 10,
                border: form.role === "visitor" ? "2px solid #4a6010" : "1.5px solid #d0d8b0",
                background: form.role === "visitor" ? "#e8f0d0" : "#fafaf8",
                color: form.role === "visitor" ? "#2d3a10" : "#888",
                fontFamily: "'Tajawal', sans-serif",
                fontSize: 14,
                fontWeight: form.role === "visitor" ? 700 : 500,
                cursor: "pointer",
                transition: "all 0.18s",
              }}
            >
              👤 مستخدم (زائر)
            </button>
            <button
              type="button"
              onClick={() => setForm({ ...form, role: "publisher" })}
              style={{
                flex: 1,
                padding: "12px 8px",
                borderRadius: 10,
                border: form.role === "publisher" ? "2px solid #4a6010" : "1.5px solid #d0d8b0",
                background: form.role === "publisher" ? "#e8f0d0" : "#fafaf8",
                color: form.role === "publisher" ? "#2d3a10" : "#888",
                fontFamily: "'Tajawal', sans-serif",
                fontSize: 14,
                fontWeight: form.role === "publisher" ? 700 : 500,
                cursor: "pointer",
                transition: "all 0.18s",
              }}
            >
              📚 ناشر
            </button>
          </div>
          <p style={{ fontSize: 12, color: "#aaa", marginTop: 6, textAlign: "center" }}>
            {form.role === "visitor"
              ? "يمكنك التصفح والتعليق والمفضلة وحجز الفعاليات"
              : "يمكنك إدارة كتبك وعرض منشوراتك في المعرض"}
          </p>
        </div>

        {error && (
          <div style={{ background: "#fee8e8", border: "1px solid #e05050", borderRadius: 8, padding: "10px 14px", marginBottom: 14, fontSize: 13, color: "#c03030" }}>
            {error}
          </div>
        )}

        <button
          className="btn-primary"
          style={{ width: "100%", fontSize: 15, padding: "12px", opacity: loading ? 0.7 : 1 }}
          onClick={handleRegister}
          disabled={loading}
        >
          {loading ? "جاري إنشاء الحساب..." : "إنشاء الحساب"}
        </button>

        <div style={{ textAlign: "center", marginTop: 20, fontSize: 14, color: "#666" }}>
          لديك حساب بالفعل؟{" "}
          <Link to="/login" style={{ color: "#4a6010", fontWeight: 700, textDecoration: "none" }}>
            تسجيل الدخول
          </Link>
        </div>
      </div>
    </div>
  );
}