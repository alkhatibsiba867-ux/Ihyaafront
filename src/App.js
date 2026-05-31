import React from "react";
import "./App.css";
import { FaUserCircle } from "react-icons/fa";
import { BrowserRouter as Router, Routes, Route, useNavigate } from "react-router-dom";
import { Link } from 'react-router-dom';

import logo from './assets/logo.png';

import { FaBell } from "react-icons/fa";

import { FavoritesProvider } from "./FavoritesContext";
import { AuthProvider } from "./AutherContext";

import Schedule from "./Schedule";
import Publishers from "./Publishers";
import Login from "./Login";
import Books from "./Books";
import Profile from "./Profile";
import Favorites from "./Favorites";
import MySchedule from "./MySchedule";
import Settings from "./Settings";
import Home from "./Home";
import Map from "./Map";
import Search from "./Search"; // أضف هذا السطر
import Notifications from "./Notifications";
const Navbar = () => {
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <div className="logo-section">
        <img src={logo} alt="احياء" className="main-logo" />
       <Link to="/notifications" className="bell">
  <FaBell />
</Link>
      </div>

      <ul className="nav-links">
        <li><Link to="/">الصفحة الرئيسية</Link></li>
        <li><Link to="/books">الكتب</Link></li>
        <li><Link to="/events">الفعاليات</Link></li>
        <li><Link to="/publishers">دور النشر</Link></li>
        <li><Link to="/map">خريطة المعرض</Link></li>
      </ul>

      <div className="nav-left">
        <Link to="/profile">
          <FaUserCircle size={40} color="#43542E" />
        </Link>

        <Link to="/login">
          <button className="login-button">
            تسجيل الدخول
          </button>
        </Link>

        {/* زر البحث */}
        <button
          className="search-button"
          onClick={() => navigate('/search')}
        >
          بحث
        </button>
      </div>
    </nav>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <Router>
          <div className="app-container" dir="rtl">
            <Navbar />

            <div className="content-area">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/books" element={<Books />} />
                <Route path="/events" element={<Schedule />} />
                <Route path="/publishers" element={<Publishers />} />
                <Route path="/login" element={<Login />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/favorites" element={<Favorites />} />
                <Route path="/schedule" element={<MySchedule />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/map" element={<Map />} />
                <Route path="/search" element={<Search />} />
                <Route path="/notifications" element={<Notifications />} />
              </Routes>
            </div>

          </div>
        </Router>
      </FavoritesProvider>
    </AuthProvider>
  );
};

export default App;