import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authAPI, publishersAPI } from "../api";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "visitor",
    publisher_name: "",   // اسم دار النشر — يُستخدم للبحث والاختيار
    publisher_id: null,   // الـ id المُختار
  });
  const [publishers, setPublishers] = useState([]);
  const [publishersLoading, setPublishersLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // جلب قائمة دور النشر عند اختيار "ناشر"
  useEffect(() => {
    if (form.role === "publisher" && publishers.length === 0) {
      setPublishersLoading(true);
      publishersAPI.getAll()
        .then(res => {
          const raw = res?.data?.data ?? res?.data ?? res ?? [];
          setPublishers(Array.isArray(raw) ? raw : []);
        })
        .catch(() => setPublishers([]))
        .finally(() => setPublishersLoading(false));
    }
  }, [form.role]);

  // فلترة الاقتراحات حسب ما يكتبه المستخدم
  const filteredPublishers = form.publisher_name.trim().length > 0
    ? publishers.filter(p =>
        p.arabic_name?.includes(form.publisher_name) ||
        p.english_name?.toLowerCase().includes(form.publisher_name.toLowerCase())
      )
    : publishers;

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
    if (form.role === "publisher" && !form.publisher_id) {
      setError("يرجى اختيار دار النشر من القائمة");
      return;
    }

    setLoading(true);
    setError("");

    try {
      if (form.role === "visitor") {
        const res = await fetch("http://localhost:8000/api/v1/register/visitor", {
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

      } else {
        // ناشر — يُرسل publisher_id لـ /register وينتظر موافقة الأدمن
        await authAPI.requestPublisher({
          name:                  form.name,
          email:                 form.email,
          password:              form.password,
          password_confirmation: form.confirmPassword,
          publisher_id:          Number(form.publisher_id),
        });

        setSuccessMsg(
          "✅ تم إرسال طلبك بنجاح! سيتم مراجعة طلبك من قِبل الإدارة وإشعارك بالنتيجة على بريدك الإلكتروني."
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (successMsg) {
    return (
      <div className="login-page">
        <div className="login-card" style={{ textAlign: "center" }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>📬</div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "#2d3a10", marginBottom: 12 }}>
            طلبك قيد المراجعة
          </h2>
          <p style={{
            fontSize: 14, color: "#556B2F", lineHeight: 1.8,
            background: "#e8f0d0", borderRadius: 12, padding: "16px 20px", marginBottom: 24,
          }}>
            {successMsg}
          </p>
          <p style={{ fontSize: 13, color: "#888", marginBottom: 20 }}>
            في انتظار موافقة المدير، يمكنك تسجيل الدخول كزائر.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            <Link to="/login">
              <button className="btn-primary" style={{ padding: "10px 24px" }}>
                تسجيل الدخول
              </button>
            </Link>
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

  return (
    <div className="login-page">
      <div className="login-card">
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: "#2d3a10" }}>إنشاء حساب جديد</h2>
          <p style={{ fontSize: 13, color: "#888", marginTop: 6 }}>انضم إلى مجتمع معرض إحياء للكتاب</p>
        </div>

        {/* نوع الحساب */}
        <div className="form-group">
          <label>نوع الحساب</label>
          <div style={{ display: "flex", gap: 12, marginTop: 6 }}>
            <button
              type="button"
              onClick={() => setForm({ ...form, role: "visitor", publisher_name: "", publisher_id: null })}
              style={{
                flex: 1, padding: "12px 8px", borderRadius: 10,
                border: form.role === "visitor" ? "2px solid #4a6010" : "1.5px solid #d0d8b0",
                background: form.role === "visitor" ? "#e8f0d0" : "#fafaf8",
                color: form.role === "visitor" ? "#2d3a10" : "#888",
                fontFamily: "'Tajawal', sans-serif", fontSize: 14,
                fontWeight: form.role === "visitor" ? 700 : 500,
                cursor: "pointer", transition: "all 0.18s",
              }}
            >
              👤 مستخدم (زائر)
            </button>
            <button
              type="button"
              onClick={() => setForm({ ...form, role: "publisher", publisher_name: "", publisher_id: null })}
              style={{
                flex: 1, padding: "12px 8px", borderRadius: 10,
                border: form.role === "publisher" ? "2px solid #4a6010" : "1.5px solid #d0d8b0",
                background: form.role === "publisher" ? "#e8f0d0" : "#fafaf8",
                color: form.role === "publisher" ? "#2d3a10" : "#888",
                fontFamily: "'Tajawal', sans-serif", fontSize: 14,
                fontWeight: form.role === "publisher" ? 700 : 500,
                cursor: "pointer", transition: "all 0.18s",
              }}
            >
              📚 ناشر
            </button>
          </div>
          {form.role === "publisher" && (
            <div style={{
              marginTop: 10, padding: "10px 14px",
              background: "#fffbe8", border: "1px solid #e0c050",
              borderRadius: 8, fontSize: 12, color: "#a07010",
            }}>
              ⚠️ سيُرسل طلبك للإدارة للمراجعة. ستُفعَّل حسابك بعد الموافقة.
            </div>
          )}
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
          />
        </div>

        {/* حقل دار النشر — إدخال نصي مع اقتراحات */}
        {form.role === "publisher" && (
          <div className="form-group">
            <label>
              دار النشر <span style={{ color: "#e05050" }}>*</span>
            </label>
            <div style={{ position: "relative" }}>
              <input
                className="form-input"
                type="text"
                value={form.publisher_name}
                onChange={e => {
                  setForm({ ...form, publisher_name: e.target.value, publisher_id: null });
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                placeholder={publishersLoading ? "⏳ جاري تحميل دور النشر..." : "اكتب اسم دار النشر..."}
                disabled={publishersLoading}
                autoComplete="off"
                style={{
                  borderColor: form.publisher_id ? "#4a6010" : undefined,
                  background: form.publisher_id ? "#f0f8e8" : undefined,
                }}
              />

              {/* أيقونة التحقق */}
              {form.publisher_id && (
                <span style={{
                  position: "absolute", left: 12, top: "50%",
                  transform: "translateY(-50%)",
                  color: "#4a6010", fontWeight: 700, fontSize: 16,
                }}>✓</span>
              )}

              {/* قائمة الاقتراحات */}
              {showSuggestions && !publishersLoading && filteredPublishers.length > 0 && (
                <div style={{
                  position: "absolute", top: "calc(100% + 4px)", right: 0, left: 0,
                  background: "white", border: "1.5px solid #d0d8b0",
                  borderRadius: 10, boxShadow: "0 6px 24px rgba(0,0,0,0.12)",
                  zIndex: 200, maxHeight: 220, overflowY: "auto",
                }}>
                  {filteredPublishers.map(p => (
                    <div
                      key={p.id}
                      onMouseDown={() => {
                        setForm({ ...form, publisher_name: p.arabic_name, publisher_id: p.id });
                        setShowSuggestions(false);
                      }}
                      style={{
                        padding: "10px 14px", cursor: "pointer",
                        fontSize: 13, borderBottom: "1px solid #f0ede0",
                        fontFamily: "'Tajawal', sans-serif",
                        background: form.publisher_id === p.id ? "#f0f4e8" : "white",
                        color: "#333",
                      }}
                    >
                      <div style={{ fontWeight: 600 }}>📚 {p.arabic_name}</div>
                      {p.english_name && (
                        <div style={{ fontSize: 11, color: "#888", marginTop: 2 }}>{p.english_name}</div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* لا توجد نتائج */}
              {showSuggestions && !publishersLoading && form.publisher_name.trim().length > 0 && filteredPublishers.length === 0 && (
                <div style={{
                  position: "absolute", top: "calc(100% + 4px)", right: 0, left: 0,
                  background: "white", border: "1.5px solid #d0d8b0",
                  borderRadius: 10, padding: "12px 14px",
                  fontSize: 13, color: "#a09070",
                  boxShadow: "0 4px 16px rgba(0,0,0,0.10)", zIndex: 200,
                }}>
                  لا توجد دار نشر بهذا الاسم
                </div>
              )}
            </div>

            {/* رسالة توضيحية */}
            {!form.publisher_id && !publishersLoading && (
              <p style={{ fontSize: 11, color: "#888", marginTop: 4 }}>
                اكتب اسم دار النشر واختر من القائمة
              </p>
            )}
            {form.publisher_id && (
              <p style={{ fontSize: 11, color: "#4a6010", marginTop: 4, fontWeight: 600 }}>
                ✓ تم اختيار دار النشر بنجاح
              </p>
            )}
          </div>
        )}

        {error && (
          <div style={{
            background: "#fee8e8", border: "1px solid #e05050",
            borderRadius: 8, padding: "10px 14px", marginBottom: 14,
            fontSize: 13, color: "#c03030",
          }}>
            {error}
          </div>
        )}

        <button
          className="btn-primary"
          style={{ width: "100%", fontSize: 15, padding: "12px", opacity: loading ? 0.7 : 1, marginTop: 8 }}
          onClick={handleRegister}
          disabled={loading}
        >
          {loading
            ? "جاري المعالجة..."
            : form.role === "publisher"
              ? "📨 إرسال طلب التسجيل"
              : "إنشاء الحساب"}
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
