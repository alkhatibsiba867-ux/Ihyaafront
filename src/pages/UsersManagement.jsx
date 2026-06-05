import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { usersAPI, rolesAPI } from "../api";

export default function UsersManagement() {
  const { currentUser, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", role_id: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");

  // ✅ useEffect قبل أي return مشروط
  useEffect(() => {
    if (currentUser && isAdmin()) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [currentUser]);

  // ✅ early return بعد كل الـ hooks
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

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, rolesRes] = await Promise.all([
        usersAPI.getAll(),
        rolesAPI.getAll(),
      ]);
      setUsers(Array.isArray(usersRes?.data) ? usersRes.data : usersRes?.data?.data ?? []);
      setRoles(Array.isArray(rolesRes?.data) ? rolesRes.data : rolesRes?.data?.data ?? []);
    } catch (e) {
      setError("تعذر تحميل المستخدمين: " + e.message);
    }
    setLoading(false);
  };

  const openEdit = (user) => {
    setEditItem(user);
    setForm({ name: user.name ?? "", email: user.email ?? "", role_id: user.role_info?.id ?? user.role_id ?? "" });
    setError("");
  };

  const handleUpdate = async () => {
    if (!form.name) { setError("الاسم مطلوب"); return; }
    try {
      await usersAPI.update(editItem.id, form);
      setSuccess("تم تعديل المستخدم ✅");
      setEditItem(null);
      fetchData();
    } catch (e) {
      setError(e.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("هل أنت متأكد من حذف هذا المستخدم؟")) return;
    try {
      await usersAPI.delete(id);
      setSuccess("تم حذف المستخدم ✅");
      fetchData();
    } catch (e) {
      setError(e.message);
    }
  };

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const getRoleBadge = (user) => {
    const role = (user.role_info?.name ?? user.role ?? "").toLowerCase();
    const colors = { admin: ["#e05050", "#fee8e8"], publisher: ["#4a6010", "#e8f0d0"], visitor: ["#7a8a50", "#f0f4e8"] };
    const [color, bg] = colors[role] ?? ["#888", "#f5f5f5"];
    return <span style={{ background: bg, color, borderRadius: 6, padding: "2px 10px", fontSize: 12, fontWeight: 700 }}>{role || "visitor"}</span>;
  };

  return (
    <div className="page-container">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <h1 className="page-title" style={{ margin: 0 }}>👥 إدارة المستخدمين</h1>
        <span style={{ background: "#e8f0d0", color: "#4a6010", borderRadius: 8, padding: "6px 14px", fontSize: 14, fontWeight: 700 }}>
          {filtered.length} مستخدم
        </span>
      </div>

      {error && <div style={{ marginBottom: 16, padding: "10px 16px", background: "#fee8e8", borderRadius: 10, color: "#c03030" }}>{error}</div>}
      {success && <div style={{ marginBottom: 16, padding: "10px 16px", background: "#e8f0d0", borderRadius: 10, color: "#4a6010" }}>{success}</div>}

      <div style={{ marginBottom: 24 }}>
        <input
          className="form-input"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="🔍 ابحث بالاسم أو البريد الإلكتروني..."
          style={{ maxWidth: 400 }}
        />
      </div>

      {editItem && (
        <div style={{ background: "rgba(255,255,255,0.95)", borderRadius: 16, padding: 24, marginBottom: 24, boxShadow: "0 4px 20px rgba(74,96,16,0.13)", border: "2px solid #a0c060" }}>
          <h3 style={{ margin: "0 0 18px", color: "#2d3a10" }}>✏️ تعديل: {editItem.name}</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "#4a6010", fontWeight: 600 }}>الاسم *</label>
              <input className="form-input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "#4a6010", fontWeight: 600 }}>البريد الإلكتروني</label>
              <input className="form-input" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} type="email" />
            </div>
            <div>
              <label style={{ display: "block", marginBottom: 6, fontSize: 13, color: "#4a6010", fontWeight: 600 }}>الدور</label>
              <select className="form-input" value={form.role_id} onChange={e => setForm(p => ({ ...p, role_id: e.target.value }))}>
                <option value="">— اختر دوراً —</option>
                {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <button className="btn-primary" onClick={handleUpdate}>💾 حفظ</button>
            <button onClick={() => setEditItem(null)} style={{ padding: "8px 18px", borderRadius: 8, border: "1.5px solid #ccc", background: "transparent", cursor: "pointer", fontFamily: "'Tajawal',sans-serif" }}>إلغاء</button>
          </div>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: "center", padding: 40, color: "#7a8a50" }}>جاري التحميل...</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: 48, marginBottom: 16 }}>👥</div>
          <p>لا يوجد مستخدمون</p>
        </div>
      ) : (
        <div style={{ background: "rgba(255,255,255,0.9)", borderRadius: 16, overflow: "hidden", boxShadow: "0 2px 12px rgba(74,96,16,0.10)" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "linear-gradient(135deg, #556B2F, #a0c060)", color: "white" }}>
                <th style={{ padding: "14px 16px", textAlign: "right", fontFamily: "'Tajawal',sans-serif", fontWeight: 700 }}>#</th>
                <th style={{ padding: "14px 16px", textAlign: "right", fontFamily: "'Tajawal',sans-serif", fontWeight: 700 }}>الاسم</th>
                <th style={{ padding: "14px 16px", textAlign: "right", fontFamily: "'Tajawal',sans-serif", fontWeight: 700 }}>البريد</th>
                <th style={{ padding: "14px 16px", textAlign: "right", fontFamily: "'Tajawal',sans-serif", fontWeight: 700 }}>الدور</th>
                <th style={{ padding: "14px 16px", textAlign: "right", fontFamily: "'Tajawal',sans-serif", fontWeight: 700 }}>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user, idx) => (
                <tr key={user.id} style={{ background: idx % 2 === 0 ? "rgba(232,240,208,0.2)" : "white", borderBottom: "1px solid rgba(74,96,16,0.06)" }}>
                  <td style={{ padding: "12px 16px", color: "#a09070", fontSize: 13 }}>{user.id}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 22 }}>👤</span>
                      <div>
                        <div style={{ fontWeight: 600, color: "#2d3a10", fontSize: 14 }}>{user.name}</div>
                        {user.publisher && <div style={{ fontSize: 11, color: "#7a8a50" }}>🏢 {user.publisher.name}</div>}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: 13, color: "#555" }}>{user.email}</td>
                  <td style={{ padding: "12px 16px" }}>{getRoleBadge(user)}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => openEdit(user)}
                        style={{ padding: "6px 12px", borderRadius: 7, border: "none", background: "#e8f0d0", color: "#4a6010", cursor: "pointer", fontFamily: "'Tajawal',sans-serif", fontWeight: 600, fontSize: 12 }}>
                        ✏️ تعديل
                      </button>
                      {user.id !== currentUser.id && (
                        <button onClick={() => handleDelete(user.id)} className="btn-danger" style={{ padding: "6px 12px", fontSize: 12 }}>🗑️</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
