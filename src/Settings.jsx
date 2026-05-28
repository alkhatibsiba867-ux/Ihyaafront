import React, { useState } from "react";
import {
  User,
  Mail,
  Lock,
  Bell,
  BookOpen,
  MessageSquare,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const Settings = () => {
  const navigate = useNavigate();

  const colors = {
    darkGreen: "#556B2F",
    beige: "#EADFBF",
    gold: "#D6B85A",
    red: "#B64040",
  };

  const [notifications, setNotifications] = useState({
    events: true,
    books: true,
    mail: true,
  });

  const toggleNotification = (key) => {
    setNotifications((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Toggle Component
  const Toggle = ({ isOn, onToggle }) => (
    <div
      onClick={onToggle}
      style={{
        width: "52px",
        height: "28px",
        backgroundColor: isOn ? colors.darkGreen : "#cfcfcf",
        borderRadius: "20px",
        position: "relative",
        cursor: "pointer",
        transition: "0.3s",
      }}
    >
      <div
        style={{
          width: "22px",
          height: "22px",
          backgroundColor: "#fff",
          borderRadius: "50%",
          position: "absolute",
          top: "3px",
          left: isOn ? "27px" : "3px",
          transition: "0.3s",
          boxShadow: "0 2px 5px rgba(0,0,0,0.2)",
        }}
      />
    </div>
  );

  // Setting Row Component
  const SettingRow = ({
  title,
  icon,
  buttonText,
}) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      backgroundColor: colors.beige,
      borderRadius: "12px",
      overflow: "hidden",
      height: "52px",
      boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
    }}
  >
    {/* Right Side - Title */}
  
<div
  style={{
    width: "170px",
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: "8px",
    fontWeight: "bold",
    color: "#333",
    fontSize: "15px",
    paddingRight: "15px",
  }}
>
  {title}
  {icon}
</div>
  
    
 

    {/* Left Side Button */}
    <button
  style={{
    width: "110px",
    height: "100%",
    border: "none",
    backgroundColor: colors.gold,
    color: "#fff",
    fontWeight: "bold",
    fontSize: "16px",
    cursor: "pointer",
   marginleft: 0,
   marginRight: 'auto',
  }}
>
  {buttonText}
</button>
  </div>
);

  return (
    <div
      style={{
        minHeight: "100vh",
      
        fontFamily: "'Cairo', sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "url('https://i.imgur.com/YOUR_IMAGE.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          opacity: 0.12,
          zIndex: 0,
        }}
      />

      {/* Content */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          padding: "25px 18px",
          maxWidth: "420px",
          margin: "0 auto",
        }}
      >
        {/* Top Bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <button
            onClick={() => navigate("/profile")}
            style={{
              border: "none",
              background: "transparent",
              cursor: "pointer",
              color: colors.darkGreen,
            }}
          >
            <ArrowRight size={26} />
          </button>

          <h2
            style={{
              backgroundColor: "#EFE2B7",
              padding: "10px 40px",
              borderRadius: "25px",
              border: `2px solid ${colors.darkGreen}`,
              fontSize: "28px",
              margin: 0,
              color: "#222",
              fontWeight: "bold",
            }}
          >
            الإعدادات
          </h2>

          <div style={{ width: "26px" }} />
        </div>

        {/* Settings Rows */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
          }}
        >
          <SettingRow
            title="اسم المستخدم"
            buttonText="تعديل"
            icon={<User size={18} color={colors.darkGreen} />}
          />

          <SettingRow
            title="البريد الإلكتروني"
            buttonText="تغيير"
            icon={<Mail size={18} color={colors.darkGreen} />}
          />

          <SettingRow
            title="كلمة المرور"
            buttonText="تغيير"
            icon={<Lock size={18} color={colors.darkGreen} />}
          />
        </div>

        {/* Notifications */}
        <div style={{ marginTop: "40px" }}>
          <h3
            style={{
              textAlign: "right",
              marginBottom: "18px",
              fontSize: "30px",
              color: "#222",
            }}
          >
            الإشعارات
          </h3>

          {/* Event */}
          <div
            style={{
              backgroundColor: colors.beige,
              borderRadius: "10px",
              padding: "12px 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "15px",
            }}
          >
            <Toggle
              isOn={notifications.events}
              onToggle={() => toggleNotification("events")}
            />

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontWeight: "bold",
              }}
            >
              إشعارات الفعاليات
              <Bell size={18} color={colors.darkGreen} />
            </div>
          </div>

          {/* Books */}
<div
  style={{
    backgroundColor: colors.beige,
    borderRadius: "10px",
    padding: "12px 16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "15px",
  }}
>
  {/* النص + الأيقونة (يمين) */}
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: "8px",
      fontWeight: "bold",
    }}
  >
    إشعارات الكتب الجديدة
    <BookOpen size={18} color={colors.darkGreen} />
  </div>

  {/* الزر (يسار) */}
  <Toggle
    isOn={notifications.books}
    onToggle={() => toggleNotification("books")}
  />
</div>      

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontWeight: "bold",
              }}
            >
              إشعارات الكتب الجديدة
              <BookOpen size={18} color={colors.darkGreen} />
            </div>
          </div>

          {/* Mail */}
          <div
            style={{
              backgroundColor: colors.beige,
              borderRadius: "10px",
              padding: "12px 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Toggle
              isOn={notifications.mail}
              onToggle={() => toggleNotification("mail")}
            />

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontWeight: "bold",
              }}
            >
              إشعارات البريد
              <MessageSquare size={18} color={colors.darkGreen} />
            </div>
          </div>
        </div>

        {/* Account */}
        <div
          style={{
            marginTop: "40px",
            textAlign: "right",
          }}
        >
          <h3
            style={{
              fontSize: "30px",
              marginBottom: "20px",
              color: "#222",
            }}
          >
            الحساب
          </h3>

          <button
            style={{
              backgroundColor: colors.red,
              border: "none",
              borderRadius: "20px",
              padding: "8px 22px",
              color: "#fff",
              fontWeight: "bold",
              cursor: "pointer",
              fontSize: "14px",
              marginLeft: 0,
              marginRight: "auto",
            }}
          >
            تسجيل الخروج
          </button>
        </div>

        {/* Bottom Books */}
       
      </div>
  
  );
};

export default Settings;