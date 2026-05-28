import React, { useState } from "react";
import { FaRegCalendarAlt } from "react-icons/fa";
import chairIcon from "./assets/chair.png";
import "@fontsource/tajawal";
const Schedule = () => {
  const colors = {
    darkGreen: "#4a7a1ecc",
    lightBeige: "#F5E6CCcc",
  };

  const [bookedEvents, setBookedEvents] = useState({});
  const [confirmId, setConfirmId] = useState(null);
  const [successId, setSuccessId] = useState(null);

  const events = [
  { id: 1, title: "ملتقى الصناعات السورية", manager: "م. سامر الحسن", date: "السبت", time: "١١:٠٠ ص", location: "الجناح الصناعي", info: "عرض أحدث المنتجات والصناعات المحلية وفرص التصدير" },
  { id: 2, title: "مهرجان الأغنية الشامية", manager: "رنا ديب", date: "السبت", time: "٠٧:٠٠ م", location: "المسرح الرئيسي", info: "أمسية فنية تجمع مطربين من سوريا والوطن العربي" },
  { id: 3, title: "معرض الابتكار التقني", manager: "أحمد المصري", date: "الأحد", time: "٠١:٠٠ م", location: "جناح التكنولوجيا", info: "عرض مشاريع تقنية وذكاء اصطناعي للشركات الناشئة" },
  { id: 4, title: "يوم المأكولات الدمشقية", manager: "الشيف علاء النجار", date: "الأحد", time: "٠٥:٠٠ م", location: "ساحة المطاعم", info: "تذوق أشهر الأكلات التراثية السورية" },
  { id: 5, title: "مؤتمر الاستثمار العربي", manager: "د. فادي عمران", date: "الاثنين", time: "١٠:٠٠ ص", location: "قاعة المؤتمرات", info: "جلسات نقاش حول فرص الاستثمار في سوريا والمنطقة" },
  { id: 6, title: "معرض الحرف اليدوية", manager: "هبة ياسين", date: "الاثنين", time: "٠٤:٠٠ م", location: "الجناح التراثي", info: "عرض منتجات يدوية وتراثية من مختلف المحافظات" },
  { id: 7, title: "بطولة الألعاب الإلكترونية", manager: "كريم عبدو", date: "الثلاثاء", time: "٠٣:٠٠ م", location: "جناح الشباب", info: "منافسات ألعاب إلكترونية وجوائز للمشاركين" },
  { id: 8, title: "ندوة الإعلام الرقمي", manager: "سمر الخطيب", date: "الثلاثاء", time: "١٢:٠٠ م", location: "القاعة الثقافية", info: "مناقشة مستقبل الإعلام وصناعة المحتوى الرقمي" },
  { id: 9, title: "عرض الأزياء الشرقية", manager: "لين أبو زيد", date: "الأربعاء", time: "٠٦:٠٠ م", location: "المسرح المفتوح", info: "تقديم تصاميم أزياء مستوحاة من التراث الشرقي" },
  { id: 10, title: "ملتقى السياحة العربية", manager: "مازن كنعان", date: "الأربعاء", time: "١١:٠٠ ص", location: "جناح السياحة", info: "تعريف بالوجهات السياحية العربية وبرامج السفر" },
  { id: 11, title: "معرض الكتاب الدولي", manager: "ريم شحادة", date: "الخميس", time: "١٠:٠٠ ص", location: "جناح الثقافة", info: "مشاركة دور نشر عربية ومحلية وإصدارات حديثة" },
  { id: 12, title: "ورشة التصوير الفوتوغرافي", manager: "يوسف درويش", date: "الخميس", time: "٠٢:٠٠ م", location: "مركز التدريب", info: "تدريب عملي على تقنيات التصوير الاحترافي" },
  { id: 13, title: "أمسية الشعر العربي", manager: "د. نزار العلي", date: "الجمعة", time: "٠٧:٣٠ م", location: "القاعة الأدبية", info: "لقاء شعري يشارك فيه شعراء من عدة دول عربية" },
  { id: 14, title: "معرض السيارات الحديثة", manager: "طارق الجندي", date: "الجمعة", time: "٠١:٠٠ م", location: "جناح السيارات", info: "عرض أحدث موديلات السيارات والتقنيات الحديثة" },
  { id: 15, title: "منتدى ريادة الأعمال", manager: "لؤي حمزة", date: "السبت", time: "١٢:٠٠ م", location: "قاعة الأعمال", info: "جلسات لدعم المشاريع الناشئة والشباب الريادي" },
  { id: 16, title: "كرنفال الأطفال", manager: "منى سليم", date: "السبت", time: "٠٥:٠٠ م", location: "الحديقة الترفيهية", info: "ألعاب ومسابقات وعروض مخصصة للأطفال" },
  { id: 17, title: "معرض الطاقة المتجددة", manager: "م. وسيم بركات", date: "الأحد", time: "١١:٠٠ ص", location: "جناح الطاقة", info: "حلول وتقنيات الطاقة الشمسية والبديلة" },
  { id: 18, title: "ملتقى السينما العربية", manager: "جهاد ناصر", date: "الأحد", time: "٠٦:٠٠ م", location: "المسرح الثقافي", info: "عروض أفلام قصيرة وحوارات مع مخرجين عرب" },
  { id: 19, title: "ورشة الذكاء الاصطناعي", manager: "د. رائد الحلبي", date: "الاثنين", time: "٠٣:٠٠ م", location: "جناح الابتكار", info: "تطبيقات الذكاء الاصطناعي في الأعمال والتعليم" },
  { id: 20, title: "حفل الختام والألعاب النارية", manager: "إياد منصور", date: "الثلاثاء", time: "٠٨:٠٠ م", location: "الساحة الرئيسية", info: "حفل فني كبير مع عروض ضوئية وألعاب نارية" },
];

  const handleBooking = (id) => {
    if (bookedEvents[id]) {
      setConfirmId(id);
    } else {
      setBookedEvents((prev) => ({ ...prev, [id]: true }));
      setSuccessId(id);
    }
  };

  const handleConfirmCancel = () => {
    setBookedEvents((prev) => ({ ...prev, [confirmId]: false }));
    setConfirmId(null);
  };

  return (
    <div
      style={{
        direction: "rtl",
        minHeight: "100vh",
        padding: "40px 20px",
    
   fontFamily: "'Tajawal', sans-serif",
      }}
    >
      {/* نافذة تم الحجز */}
      {successId && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "12px",
              padding: "30px 40px",
              textAlign: "center",
              boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
              minWidth: "280px",
            }}
          >
            <p style={{ fontSize: "28px", marginBottom: "8px" }}>🎉</p>
            <p style={{ fontSize: "18px", fontWeight: "bold", marginBottom: "20px", color: "#333" }}>
              تم حجز مقعدك بنجاح!
            </p>
            <button
              onClick={() => setSuccessId(null)}
              style={{
                padding: "8px 30px",
                backgroundColor: "#6B8E23",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "25px",
              }}
            >
              حسناً
            </button>
          </div>
        </div>
      )}

      {/* نافذة تأكيد الإلغاء */}
      {confirmId && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "12px",
              padding: "30px 40px",
              textAlign: "center",
              boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
              minWidth: "150px",
            }}
          >
            <p style={{ fontSize: "18px", fontWeight: "bold", marginBottom: "20px", color: "#333" }}>
              هل أنت متأكد من إلغاء الحجز؟
            </p>
            <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
              <button
                onClick={handleConfirmCancel}
                style={{
                  padding: "8px 24px",
                  backgroundColor: "#c0392b",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "bold",
                  fontSize: "18px",
                }}>
                نعم، إلغاء
              </button>
              <button
                onClick={() => setConfirmId(null)}
                style={{
                  padding: "8px 24px",
                  backgroundColor: "#6B8E23",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "bold",
                  fontSize: "18px",
                }}
              >
                تراجع
              </button>
            </div>
          </div>
        </div>
      )}

      <h2 style={{ textAlign: "right", color: "#333", marginBottom: "60px", marginRight: "300px" }}>
        جدول الفعاليات
      </h2>

      <div
        style={{
          maxWidth: "900px",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: "25px",
        }}
      >
        {events.map((event) => (
          <div
            key={event.id}
            style={{
              display: "flex",
              flexDirection: "row",
              height: "150px",
              borderRadius: "12px",
              overflow: "hidden",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            }}
          >
            {/* القسم البيج - اليمين */}
           {/* القسم البيج - اليمين */}
<div
  style={{
    width: "170px",
    backgroundColor: colors.lightBeige,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    color: "#555",
    borderLeft: "1px solid rgba(0,0,0,0.05)",
    gap: "8px",
    flexShrink: 0,
  }}
>
<FaRegCalendarAlt size={60} color="#4a7a1e" />
  <div
    style={{
      textAlign: "right",
      fontSize: "15px",
      lineHeight: "1.6",
      fontWeight: "bold",
      color: "#444",
      width: "100%",
      paddingRight: "16px",
    }}
  >
    <div>اليوم: {event.date}</div>
    <div>الساعة: {event.time}</div>
    <div>المكان: {event.location}</div>
  </div>
</div>

{/* القسم الأخضر - اليسار */}
<div
  style={{
    flex: 1,
    backgroundColor: colors.darkGreen,
    padding: "3px 20px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  }}
>
  <div style={{ textAlign: "right", color: "white" }}>
    <h3 style={{ margin: "0 0 3px 0", fontSize: "20px" }}> اسم الفعالية:  {event.title}</h3>
    <p style={{ margin: "0 0 3px 0", fontSize: "20px" }}> مدير الفعالية: {event.manager}</p>
    <p style={{ margin: "0", fontSize: "20px", }}> نبذة عن فعالية :  {event.info}</p>
  </div>

  <div style={{ display: "flex", justifyContent: "flex-end" }}>
    <button
      onClick={() => handleBooking(event.id)}
      style={{
        width: "170px",
        height: "40px",
        backgroundColor: bookedEvents[event.id] ? "#c0392b" : "#F5E6CCcc",
        border: "none",
        borderRadius: "10px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "10px",
        cursor: "pointer",
        boxShadow: "0 4px 4px rgba(0,0,0,0.2)",
        transition: "background-color 0.3s",
      }}
    >
      <img src={chairIcon} alt="chair" style={{ width: "30px" }} />
      <span style={{ color: bookedEvents[event.id] ? "white" : "#444", fontWeight: "bold" }}>
        {bookedEvents[event.id] ? "إلغاء الحجز" : "احجز مقعدك"}
      </span>
    </button>
  </div>
</div>
          </div>
        ))}
      </div>
    </div>
  );
};


export default Schedule;