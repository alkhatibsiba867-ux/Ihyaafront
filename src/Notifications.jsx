import React, { useState } from "react";

const Notifications = () => {
const [activeFilter, setActiveFilter] = useState("all");

const notifications = [
{
id: 1,
type: "book",
icon: "📚",
title: "تمت إضافة كتاب جديد",
text: "تم إضافة كتاب جديد إلى المكتبة",
time: "منذ 10 دقائق",
color: "#556B0F",
bg: "#EEF5E3",
},
{
id: 2,
type: "event",
icon: "🎤",
title: "فعالية جديدة غداً",
text: 'ندوة بعنوان "القراءة حياة"',
time: "منذ ساعة",
color: "#D4A017",
bg: "#FFF5DB",
},
{
id: 3,
type: "mail",
icon: "✉️",
title: "وصل بريد جديد",
text: "لديك رسالة جديدة",
time: "منذ 3 ساعات",
color: "#4F7ECF",
bg: "#EAF2FF",
},
{
id: 4,
type: "book",
icon: "📚",
title: "تم تحديث كتاب",
text: "تم تعديل معلومات كتاب",
time: "أمس",
color: "#556B0F",
bg: "#EEF5E3",
},
];

const filteredNotifications =
activeFilter === "all"
? notifications
: notifications.filter(
(item) => item.type === activeFilter
);

const buttonStyle = (type) => ({
background:
activeFilter === type ? "#556B0F" : "#EFE1A7",
color:
activeFilter === type ? "#fff" : "#556B0F",
border: "none",
borderRadius: "25px",
padding: "25px 60px",
cursor: "pointer",
fontSize: "25px",
fontWeight: "bold",
});

return (
<div
style={{
direction: "rtl",
minHeight: "100vh",
padding: "40px",
fontFamily: "Cairo, sans-serif",
}}
>
<div
style={{
maxWidth: "1000px",
margin: "0 auto",
}}
>
<div
style={{
width: "fit-content",
margin: "0 auto 30px",
background: "#EFE1A7",
border: "2px solid #556B0F",
borderRadius: "40px",
padding: "15px 50px",
fontSize: "32px",
fontWeight: "bold",
}}
>
🔔 الإشعارات </div>


    <div
      style={{
        display: "flex",
        justifyContent: "center",
        gap: "10px",
        marginBottom: "30px",
        flexWrap: "wrap",
      }}
    >
      <button
        style={buttonStyle("all")}
        onClick={() => setActiveFilter("all")}
      >
        الكل
      </button>

      <button
        style={buttonStyle("event")}
        onClick={() => setActiveFilter("event")}
      >
        🎤 الفعاليات
      </button>

      <button
        style={buttonStyle("book")}
        onClick={() => setActiveFilter("book")}
      >
        📚 الكتب
      </button>

      <button
        style={buttonStyle("mail")}
        onClick={() => setActiveFilter("mail")}
      >
        ✉️ البريد
      </button>
    </div>

    {filteredNotifications.length > 0 ? (
      filteredNotifications.map((item) => (
        <div
          key={item.id}
          style={{
            background: "#fff",
            borderRadius: "20px",
            padding: "20px",
            marginBottom: "20px",
            boxShadow:
              "0 4px 12px rgba(0,0,0,0.08)",
            display: "flex",
            alignItems: "center",
            gap: "15px",
            borderRight: `8px solid ${item.color}`,
          }}
        >
          <div
            style={{
              width: "70px",
              height: "70px",
              borderRadius: "50%",
              background: item.bg,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              fontSize: "30px",
            }}
          >
            {item.icon}
          </div>

          <div style={{ flex: 1 }}>
            <h3
              style={{
                margin: "0 0 10px",
                color: "#222",
              }}
            >
              {item.title}
            </h3>

            <p
              style={{
                margin: "0 0 10px",
                color: "#666",
              }}
            >
              {item.text}
            </p>
            <span
              style={{
                color: "#888",
                fontSize: "14px",
              }}
            >
              {item.time}
            </span>
          </div>
        </div>
      ))
    ) : (
      <div
        style={{
          background: "#fff",
          borderRadius: "25px",
          padding: "70px 30px",
          textAlign: "center",
          border: "2px solid #E6D9B8",
          boxShadow:
            "0 4px 15px rgba(0,0,0,0.05)",
        }}
      >
        <div
          style={{
            fontSize: "100px",
            marginBottom: "20px",
          }}
        >
          🔔
        </div>

        <h2
          style={{
            color: "#43542E",
            marginBottom: "15px",
          }}
        >
          لا توجد إشعارات حالياً
        </h2>

        <p
          style={{
            color: "#666",
            fontSize: "18px",
            lineHeight: "1.8",
          }}
        >
          ستظهر هنا إشعارات الكتب
          والفعاليات والبريد
          <br />
          عند توفرها
        </p>
      </div>
    )}
  </div>
</div>


);
};

export default Notifications;