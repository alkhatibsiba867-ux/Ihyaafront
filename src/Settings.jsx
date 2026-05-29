import React, { useState } from "react";
import {
  User,
  Mail,
  Lock,
  Bell,
  BookOpen,
  MailCheck,
  ArrowRight,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

const Settings = () => {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState({
    events: true,
    books: true,
    mail: true,
  });

  const colors = {
    green: "#556B16",
    beige: "#E7D89F",
    red: "#D97770",
  };

  const toggleNotification = (key) => {
    setNotifications((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Toggle
  const Toggle = ({ active, onClick }) => (
    <div
      onClick={onClick}
      style={{
        width: "50px",
        height: "28px",
        borderRadius: "30px",
        background: active ? colors.green : "#ccc",
        position: "relative",
        cursor: "pointer",
        transition: "0.3s",
      }}
    >
      <div
        style={{
          width: "21px",
          height: "21px",
          borderRadius: "50%",
          background: "#fff",
          position: "absolute",
          top: "3.5px",
          left: active ? "25px" : "4px",
          transition: "0.3s",
        }}
      />
    </div>
  );

  // Setting Row
  const SettingRow = ({ title, icon, buttonText }) => (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        marginBottom: "35px",
        width: "900px",
        height: "60px",
        marginInline: "auto",
      }}
    >
      {/* Right Beige */}
      <div
        style={{
          width: "260px",
          background: colors.beige,
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
          gap: "10px",
          paddingRight: "20px",
          fontSize: "22px",
          fontWeight: "600",
          color: "#111",
        }}
      >
        <span>{title}</span>
        {icon}
      </div>

      {/* Left Green */}
      <div
        style={{
          width: "500px",
          height: "100%",
          background: colors.green,
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          paddingRight: "12px",
        }}
      >
        <button
          style={{
            border: "none",
            background: colors.beige,
            borderRadius: "40px",
            padding: "9px 42px",
            fontSize: "18px",
            fontWeight: "700",
            cursor: "pointer",
            fontFamily: "Cairo",
            color: "#222",
          }}
        >
          {buttonText}
        </button>
      </div>
    </div>
  );

  // Notification Row
  const NotificationRow = ({
    title,
    icon,
    active,
    onClick,
  }) => (
    <div
      style={{
        width: "780px",
        marginInline: "auto",
        height: "60px",
        background: colors.beige,
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 14px",
        marginBottom: "24px",
      }}
    >
      {/* Text */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          fontSize: "22px",
          fontWeight: "600",
          color: "#111",
        }}
      >
        {title}
        {icon}
      </div>

      {/* Toggle */}
      <Toggle active={active} onClick={onClick} />
    </div>
  );

  return (
    <div
      dir="rtl"
      style={{
        minHeight: "100vh",
        fontFamily: "'Cairo', sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
    >
     

      {/* Main */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          maxWidth: "780px",
          margin: "0 auto",
          padding: "60px 40px",
        }}
      >
        <div
          style={{
            minHeight: "100vh",
            direction: "rtl",
            fontFamily: "Arial, sans-serif",
            padding: "30px 20px",
            position: "relative",
          }}
        >
          {/* Back Button */}
          <button
            onClick={() => navigate("/profile")}
            style={{
              position: "absolute",
              top: "20px",
              left: "20px",
              backgroundColor: "transparent",
              border: "2px solid #5A6E3F",
              borderRadius: "8px",
              padding: "6px 12px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "5px",
              color: "#5A6E3F",
              fontWeight: "bold",
            }}
          >
            <ArrowRight size={16} />
            رجوع
          </button>

          {/* Title */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginBottom: "90px",
            }}
          >
            <div
              style={{
                background: colors.beige,
                border: `2px solid ${colors.green}`,
                borderRadius: "45px",
                padding: "14px 100px",
                fontSize: "48px",
                fontWeight: "700",
                color: "#111",
              }}
            >
              الإعدادات
            </div>
          </div>

          {/* Settings Rows */}
          <SettingRow
            title="اسم المستخدم"
            icon={<User size={22} color="#6D7B34" />}
            buttonText="تعديل"
          />

          <SettingRow
            title="البريد الإلكتروني"
            icon={<Mail size={22} color="#6D7B34" />}
            buttonText="تغيير"
          />

          <SettingRow
            title="كلمة المرور"
            icon={<Lock size={22} color="#6D7B34" />}
            buttonText="تغيير"
          />

          {/* Notifications */}
          <div style={{ marginTop: "90px" }}>
            <h2
              style={{
                textAlign: "right",
                fontSize: "48px",
                marginBottom: "35px",
                color: "#111",
              }}
            >
              الإشعارات
            </h2>

            <NotificationRow
              title="إشعارات الفعاليات"
              icon={<Bell size={22} color="#C89B1B" />}
              active={notifications.events}
              onClick={() => toggleNotification("events")}
            />

            <NotificationRow
              title="إشعارات الكتب الجديدة"
              icon={<BookOpen size={22} color="#5E7B2C" />}
              active={notifications.books}
              onClick={() => toggleNotification("books")}
            />

            <NotificationRow
              title="إشعارات البريد"
              icon={<MailCheck size={22} color="#5E7B2C" />}
              active={notifications.mail}
              onClick={() => toggleNotification("mail")}
            />
          </div>

          {/* Account */}
          <div
            style={{
              marginTop: "90px",
            }}
          >
            <h2
              style={{
                fontSize: "48px",
                marginBottom: "25px",
                color: "#111",
                textAlign: "right",
              }}
            >
              الحساب
            </h2>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              <button
                style={{
                  background: colors.red,
                  border: "1px solid #8E3A35",
                  borderRadius: "40px",
                  padding: "12px 38px",
                  fontSize: "20px",
                  fontWeight: "600",
                  cursor: "pointer",
                  fontFamily: "Cairo",
                  color: "#111",
                }}
              >
                تسجيل الخروج 🚪
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;