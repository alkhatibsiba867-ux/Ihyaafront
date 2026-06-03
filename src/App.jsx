import { Routes, Route, NavLink, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "./context/AuthContext";
import { useBooks } from "./context/BooksContext";
import { notificationsAPI } from "./api";

import Books from "./pages/Books";
import Favorites from "./pages/Favorites";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Schedule from "./pages/Schedule";
import MySchedule from "./pages/MySchedule";
import Publishers from "./pages/Publishers";
import Settings from "./pages/Settings";
import HomePage from "./pages/HomePage";
import MapPage from "./pages/MapPage";
import Admin from "./pages/Admin";
import Register from "./pages/Register";
import PublisherDashboard from "./pages/Publisherdashboard";
import Notifications from "./pages/Notifications";
import Booths from "./pages/Booths";
import Halls from "./pages/Halls";
import FairEditions from "./pages/FairEditions";
import Recommendations from "./pages/Recommendations";
import RolesPermissions from "./pages/RolesPermissions";
import UsersManagement from "./pages/UsersManagement";

import logo from "./assets/logo.png";

function Navbar() {
  const auth            = useAuth();
  const books           = useBooks();
  const navigate        = useNavigate();

  const currentUser     = auth?.currentUser     ?? null;
  const isAdmin         = auth?.isAdmin         ?? (() => false);
  const isPublisher     = auth?.isPublisher     ?? (() => false);
  const logout          = auth?.logout          ?? (async () => {});
  const pendingRequests = books?.pendingRequests ?? [];

  const pendingCount    = pendingRequests.length;
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  // ✅ تحقق آمن
  const userIsAdmin     = currentUser && isAdmin();
  const userIsPublisher = currentUser && isPublisher();

  useEffect(() => {
    if (!currentUser) { setUnreadNotifCount(0); return; }
    notificationsAPI.getAll()
      .then(res => {
        const raw  = res?.data ?? res ?? [];
        const list = Array.isArray(raw) ? raw : [];
        setUnreadNotifCount(list.filter(n => n.current_status === "unread").length);
      })
      .catch(() => {});
  }, [currentUser]);

  const handleLogout = async () => {
    try { await logout(); } catch (_) {}
    navigate("/");
  };

  return (
    <nav className="navbar">
      <NavLink to="/" style={{ textDecoration: "none" }}>
        <img src={logo} alt="إحياء" className="main-logo" />
      </NavLink>

      <ul className="nav-links">
        <NavLink to="/" end style={{ textDecoration: "none" }}>
          <li>الرئيسية</li>
        </NavLink>
        <NavLink to="/books" style={{ textDecoration: "none" }}>
          <li>الكتب</li>
        </NavLink>
        <NavLink to="/schedule" style={{ textDecoration: "none" }}>
          <li>الفعاليات</li>
        </NavLink>
        <NavLink to="/publishers" style={{ textDecoration: "none" }}>
          <li>دور النشر</li>
        </NavLink>
        <NavLink to="/map" style={{ textDecoration: "none" }}>
          <li>خريطة المعرض</li>
        </NavLink>
        <NavLink to="/recommendations" style={{ textDecoration: "none" }}>
          <li>🤖 توصيات</li>
        </NavLink>

        {/* ✅ المفضلة وجدولي للمستخدم العادي فقط — لا تظهر للأدمن */}
        {currentUser && !userIsAdmin && (
          <>
            <NavLink to="/favorites" style={{ textDecoration: "none" }}>
              <li>المفضلة ❤️</li>
            </NavLink>
            <NavLink to="/my-schedule" style={{ textDecoration: "none" }}>
              <li>جدولي 📅</li>
            </NavLink>
          </>
        )}

        {userIsPublisher && (
          <NavLink to="/publisher" style={{ textDecoration: "none" }}>
            <li>📚 كتبي</li>
          </NavLink>
        )}

        {userIsAdmin && (
          <NavLink to="/admin" style={{ textDecoration: "none" }}>
            <li style={{ position: "relative" }}>
              لوحة المدير
              {pendingCount > 0 && (
                <span style={{
                  position: "absolute", top: -6, left: -4,
                  background: "#e05050", color: "white", borderRadius: "50%",
                  width: 18, height: 18, fontSize: 10,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontWeight: 700,
                }}>
                  {pendingCount}
                </span>
              )}
            </li>
          </NavLink>
        )}
      </ul>

      <div className="nav-left">
        {currentUser ? (
          <>
            <NavLink to="/notifications" style={{ textDecoration: "none" }}>
              <button className="nav-icon-btn" title="الإشعارات" style={{ position: "relative" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4a6010" strokeWidth="2">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                </svg>
                {unreadNotifCount > 0 && (
                  <span style={{
                    position: "absolute", top: -4, right: -4,
                    background: "#e05050", color: "white",
                    borderRadius: "50%", width: 16, height: 16,
                    fontSize: 10, fontWeight: 700,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    pointerEvents: "none",
                  }}>
                    {unreadNotifCount > 9 ? "9+" : unreadNotifCount}
                  </span>
                )}
              </button>
            </NavLink>

            <NavLink to="/settings" style={{ textDecoration: "none" }}>
              <button className="nav-icon-btn" title="الإعدادات">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4a6010" strokeWidth="2">
                  <circle cx="12" cy="12" r="3"/>
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
                </svg>
              </button>
            </NavLink>

            <NavLink to="/profile" style={{ textDecoration: "none" }}>
              <div style={{
                display: "flex", alignItems: "center", gap: 8, cursor: "pointer",
                background: "rgba(74,96,16,0.08)", borderRadius: 20, padding: "4px 12px",
              }}>
                <span style={{ fontSize: 20 }}>👤</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#4a6010" }}>
                  {currentUser.name?.split(" ")[0]}
                </span>
              </div>
            </NavLink>

            <button
              onClick={handleLogout}
              className="login-button"
              style={{
                background: "#e05050", color: "white", border: "none",
                borderRadius: 8, padding: "7px 14px",
                fontFamily: "'Tajawal',sans-serif", fontSize: 13,
                fontWeight: 600, cursor: "pointer",
              }}
            >
              تسجيل الخروج
            </button>
          </>
        ) : (
          <NavLink to="/login" style={{ textDecoration: "none" }}>
            <button className="login-button">تسجيل الدخول</button>
          </NavLink>
        )}
      </div>
    </nav>
  );
}

function App() {
  return (
    <div className="app-bg">
      <Navbar />
      <Routes>
        <Route path="/"                  element={<HomePage />} />
        <Route path="/books"             element={<Books />} />
        <Route path="/favorites"         element={<Favorites />} />
        <Route path="/login"             element={<Login />} />
        <Route path="/register"          element={<Register />} />
        <Route path="/profile"           element={<Profile />} />
        <Route path="/schedule"          element={<Schedule />} />
        <Route path="/my-schedule"       element={<MySchedule />} />
        <Route path="/publishers"        element={<Publishers />} />
        <Route path="/settings"          element={<Settings />} />
        <Route path="/map"               element={<MapPage />} />
        <Route path="/admin"             element={<Admin />} />
        <Route path="/admin/users"       element={<UsersManagement />} />
        <Route path="/admin/roles"       element={<RolesPermissions />} />
        <Route path="/publisher"         element={<PublisherDashboard />} />
        <Route path="/notifications"     element={<Notifications />} />
        <Route path="/booths"            element={<Booths />} />
        <Route path="/halls"             element={<Halls />} />
        <Route path="/fair-editions"     element={<FairEditions />} />
        <Route path="/recommendations"   element={<Recommendations />} />
      </Routes>
    </div>
  );
}

export default App;