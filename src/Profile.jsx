import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, CalendarClock, Settings, User } from "lucide-react";

const Profile = () => {
  const navigate = useNavigate();
  const [activeId, setActiveId] = useState(null);

  const colors = {
    darkGreen: "#5A6E3F",
    lightBeige: "#EBE2CD",
  };

  const menuItems = [
    {
      id: 1,
      text: "كتبي المفضلة",
      icon: <Heart size={40} color={colors.darkGreen} />,
      path: "/favorites",
    },
    {
      id: 2,
      text: "جدول فعالياتي",
      icon: <CalendarClock size={40} color={colors.darkGreen} />,
      path: "/schedule",
    },
    {
      id: 3,
      text: "الإعدادات",
      icon: <Settings size={40} color={colors.darkGreen} />,
      path: "/settings",
    },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        paddingTop: "120px",
        direction: "rtl",
        fontFamily: "Arial",
      }}
    >
      <div style={{ width: "100%", maxWidth: "1200px", padding: "20px 20px" }}>

        {/* ================= PROFILE HEADER ================= */}
        <div style={{ textAlign: "center", marginBottom: "100px" }}>
          <div
            style={{
              width: "150px",
              height: "150px",
              borderRadius: "50%",
              border: `6px solid ${colors.darkGreen}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "auto",
            }}
          >
            <User size={135} color={colors.darkGreen} />
          </div>

          <h1 style={{ color: colors.darkGreen, marginTop: "10px" }}>
            الملف الشخصي
          </h1>
        </div>

        {/* ================= MENU BUTTONS ================= */}
        <div style={{ display: "flex", flexDirection: "column", gap: "35px" }}>
          {menuItems.map((item) => (
            <button
              key={item.id}
              onMouseDown={() => setActiveId(item.id)}
              onMouseUp={() => setActiveId(null)}
              onClick={() => {
                setActiveId(item.id);
                setTimeout(() => navigate(item.path), 200);
              }}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                height: "95px",
                border: "none",
                borderRadius: "12px",
                cursor: "pointer",
                overflow: "hidden",
                backgroundColor: colors.lightBeige,
                boxShadow:
                  activeId === item.id
                    ? `0 0 30px ${colors.darkGreen}`
                    : "0 6px 12px rgba(0,0,0,0.15)",
                transform: activeId === item.id ? "scale(0.98)" : "scale(1)",
                transition: "all 0.2s ease",
                padding: 0,
              }}
            >
              {/* Icon */}
              <div
                style={{
                  width: "100px",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {item.icon}
              </div>

              {/* Text */}
              <div
                style={{
                  flex: 1,
                  height: "100%",
                  backgroundColor: colors.darkGreen,
                  color: "white",
                  fontSize: "22px",
                  fontWeight: "bold",
                  textAlign: "right",
                  paddingRight: "20px",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                {item.text}
              </div>
            </button>
          ))}
        </div>

      </div>
    </div>
  );
};

export default Profile;