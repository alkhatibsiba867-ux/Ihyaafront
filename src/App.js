import React from "react";
import { BrowserRouter as Router, Routes, Route, NavLink } from "react-router-dom";
import backgroundImage from "./assets/bng.png";
import { FavoritesProvider } from "./FavoritesContext";
import { AuthProvider } from "./AutherContext"; // جديد

import { FaUserCircle, FaSearch } from "react-icons/fa";

import Schedule from "./Schedule";
import Publishers from "./Publishers";
import Login from "./Login";
import Books from "./Books";
import Profile from "./Profile";
import Favorites from "./Favorites";
import MySchedule from "./MySchedule";
import Settings from "./Settings";

const HomePlaceholder = () => (
  <div style={styles.placeholderPage}>
    📚 أهلاً بك في الصفحة الرئيسية لمعرض إحياء
  </div>
);

const MapPlaceholder = () => (
  <div style={styles.placeholderPage}>
    🗺 خريطة أجنحة المعرض (قيد الإنشاء)
  </div>
);

const App = () => {
  const linkStyle = ({ isActive }) => ({
    textDecoration: "none",
    color: isActive ? "#2E3B1E" : "#4A4A4A",
    fontWeight: isActive ? "bold" : "500",
    fontSize: "18px",
    transition: "0.2s",
  });

  return (
    <AuthProvider>
      <FavoritesProvider>
        <Router>
          <div style={styles.container} dir="rtl">
            <nav style={styles.navbar}>
              <div style={styles.rightSection}>
                <div style={styles.logoContainer}>
                  <span style={styles.logoIcon}>📚</span>
                  <span style={styles.logoText}>إحياء</span>
                </div>
                <div style={styles.linksContainer}>
                  <NavLink to="/" style={linkStyle}>الصفحة الرئيسية</NavLink>
                  <NavLink to="/books" style={linkStyle}>الكتب</NavLink>
                  <NavLink to="/events" style={linkStyle}>الفعاليات</NavLink>
                  <NavLink to="/publishers" style={linkStyle}>دور النشر</NavLink>
                  <NavLink to="/map" style={linkStyle}>خريطة المعرض</NavLink>
                </div>
              </div>
              <div style={styles.darkGreenCapsule}>
                <FaSearch color="#fff" />
                <NavLink
                  to="/login"
                  style={({ isActive }) => ({
                    color: isActive ? "#A3B882" : "#fff",
                    textDecoration: "none",
                    fontSize: "16px",
                  })}
                >
                  تسجيل الدخول
                </NavLink>
                <NavLink to="/profile" style={styles.profileIconWrapper}>
                  <FaUserCircle size={32} color="#fff" />
                </NavLink>
              </div>
            </nav>
            <div style={styles.contentArea}>
              <Routes>
                <Route path="/" element={<HomePlaceholder />} />
                <Route path="/books" element={<Books />} />
                <Route path="/events" element={<Schedule />} />
                <Route path="/publishers" element={<Publishers />} />
                <Route path="/login" element={<Login />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/favorites" element={<Favorites />} />
                <Route path="/schedule" element={<MySchedule />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/map" element={<MapPlaceholder />} />
              </Routes>
            </div>
          </div>
        </Router>
      </FavoritesProvider>
    </AuthProvider>
  );
};

export default App;

const styles = {
  container: {
    direction: "rtl",
    fontFamily: "Arial, sans-serif",
    backgroundImage: `url(${backgroundImage})`,
    backgroundSize: "100% 100%",
    backgroundPosition: "center",
    backgroundAttachment: "fixed",
    backgroundRepeat: "no-repeat",
    minHeight: "100vh",
    width: "100%",display: "flex",
    flexDirection: "column",
  },
  navbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "15px 40px",
    backgroundColor: "#E2EBD5",
    borderBottom: "1px solid #cedaba",
    height: "85px",
    boxSizing: "border-box",
  },
  rightSection: {
    display: "flex",
    alignItems: "center",
    gap: "60px",
  },
  logoContainer: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  logoIcon: { fontSize: "28px" },
  logoText: {
    fontSize: "32px",
    fontWeight: "bold",
    color: "#2E3B1E",
  },
  linksContainer: {
    display: "flex",
    gap: "35px",
  },
  darkGreenCapsule: {
    display: "flex",
    alignItems: "center",
    backgroundColor: "#43542E",
    borderRadius: "50px",
    padding: "6px 20px",
    gap: "15px",
    height: "48px",
  },
  profileIconWrapper: {
    display: "flex",
    alignItems: "center",
    borderRight: "1px solid #5a6e43",
    paddingRight: "10px",
  },
  contentArea: { padding: "40px" },
  placeholderPage: {
    textAlign: "center",
    fontSize: "26px",
    marginTop: "100px",
    color: "#666",
    fontWeight: "500",
  },
};