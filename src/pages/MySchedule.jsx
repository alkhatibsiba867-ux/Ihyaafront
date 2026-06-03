import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { eventBookingsAPI, eventsAPI } from "../api";

export default function MySchedule() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [msg, setMsg]                   = useState("");

  // ── Modal التفاصيل ──
  const [selectedEvent, setSelectedEvent] = useState(null);  // بيانات الفعالية الكاملة
  const [modalLoading, setModalLoading]   = useState(false);
  const [modalBookingId, setModalBookingId] = useState(null); // لمعرفة أي حجز مفتوح

  useEffect(() => {
    if (!currentUser) { setLoading(false); return; }
    eventBookingsAPI.getAll()
      .then(res => {
        const raw = res?.data?.data ?? res?.data ?? res ?? [];
        setBookings(Array.isArray(raw) ? raw : []);
      })
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, [currentUser]);

  // ── جلب تفاصيل الفعالية الكاملة عند الضغط على "التفاصيل" ──
  const handleShowDetails = async (booking) => {
    const eventId = booking.event?.id;
    if (!eventId) return;

    setModalBookingId(booking.id);
    setModalLoading(true);
    setSelectedEvent(null);

    try {
      const res = await eventsAPI.getOne(eventId);
      // eventsAPI.getOne يُرجع { data: {...} } أو مباشرة الكائن
      const event = res?.data ?? res;
      setSelectedEvent({ ...event, _bookingId: booking.id, _bookingDate: booking.booking_date });
    } catch (_) {
      setSelectedEvent({ title: booking.event?.title, _error: true });
    } finally {
      setModalLoading(false);
    }
  };

  const closeModal = () => {
    setSelectedEvent(null);
    setModalBookingId(null);
  };

  const handleCancel = async (bookingId, eventTitle) => {
    try {
      await eventBookingsAPI.cancel(bookingId);
      setBookings(prev => prev.filter(b => b.id !== bookingId));
      closeModal();
      setMsg(`✅ تم إلغاء حجز "${eventTitle}" بنجاح`);
      setTimeout(() => setMsg(""), 3000);
    } catch (err) {
      setMsg(`❌ ${err.message}`);
      setTimeout(() => setMsg(""), 3000);
    }
  };

  // ── حالة: غير مسجل ──
  if (!currentUser) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div style={{ fontSize: 48, marginBottom: 16 }}>🔒</div>
          <p>يجب تسجيل الدخول لعرض جدولك</p>
          <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => navigate("/login")}>
            تسجيل الدخول
          </button>
        </div>
      </div>
    );
  }

  // ── حالة: تحميل ──
  if (loading) {
    return (
      <div className="page-container" style={{ textAlign: "center", padding: 60, color: "#7a8a50" }}>
        جاري تحميل حجوزاتك...
      </div>
    );
  }

  return (
    <div className="page-container">
      <h1 className="page-title">جدولي ({bookings.length})</h1>

      {/* ── رسالة النجاح أو الخطأ ── */}
      {msg && (
        <div style={{
          background: msg.startsWith("✅") ? "#e8f4e8" : "#fee8e8",
          border: `1px solid ${msg.startsWith("✅") ? "#4a8050" : "#e05050"}`,
          borderRadius: 10, padding: "12px 16px", marginBottom: 20,
          fontSize: 14, color: msg.startsWith("✅") ? "#2d6030" : "#c03030",
        }}>
          {msg}
        </div>
      )}

      {/* ── حالة: لا توجد حجوزات ── */}
      {bookings.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: 48, marginBottom: 16 }}>📅</div>
          <p>لم تسجل في أي فعالية بعد</p>
          <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => navigate("/schedule")}>
            تصفح الفعاليات
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {bookings.map(booking => {
            const event = booking.event ?? {};
            return (
              <div key={booking.id} style={{
                background: "rgba(255,255,255,0.92)", borderRadius: 14,
                overflow: "hidden",
                boxShadow: "0 2px 10px rgba(74,96,16,0.08)",
                border: "1px solid rgba(74,96,16,0.08)",
                padding: "18px 20px",
                display: "flex", justifyContent: "space-between",
                alignItems: "center", flexWrap: "wrap", gap: 12,
              }}>
                {/* ── معلومات الفعالية الأساسية ── */}
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, color: "#2d3a10", marginBottom: 6 }}>
                    {event.title ?? "فعالية"}
                  </h3>
                  <div style={{ fontSize: 11, color: "#a09070", marginTop: 4 }}>
                    رقم الحجز: #{booking.id}
                  </div>
                  {booking.booking_date && (
                    <div style={{ fontSize: 11, color: "#a09070", marginTop: 2 }}>
                      📌 تاريخ التسجيل: {booking.booking_date?.split("T")[0]}
                    </div>
                  )}
                </div>

                {/* ── الأزرار ── */}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button
                    onClick={() => handleShowDetails(booking)}
                    disabled={modalLoading && modalBookingId === booking.id}
                    style={{
                      padding: "7px 16px", borderRadius: 8,
                      border: "1.5px solid #a0c060",
                      background: "#e8f0d0", color: "#4a6010",
                      fontSize: 13, fontWeight: 600, cursor: "pointer",
                      fontFamily: "'Tajawal', sans-serif",
                      opacity: (modalLoading && modalBookingId === booking.id) ? 0.6 : 1,
                    }}
                  >
                    {modalLoading && modalBookingId === booking.id ? "جاري التحميل..." : "📋 التفاصيل"}
                  </button>

                  <button
                    onClick={() => handleCancel(booking.id, event.title)}
                    style={{
                      padding: "7px 16px", borderRadius: 8, border: "none",
                      background: "#fee8e8", color: "#c03030",
                      fontSize: 13, fontWeight: 700, cursor: "pointer",
                      fontFamily: "'Tajawal', sans-serif",
                    }}
                  >
                    إلغاء الحجز
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ════════════════════════════════
          Modal تفاصيل الفعالية
      ════════════════════════════════ */}
      {selectedEvent && (
        <div
          onClick={e => e.target === e.currentTarget && closeModal()}
          style={{
            position: "fixed", inset: 0, zIndex: 1000,
            background: "rgba(0,0,0,0.45)",
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: 16,
          }}
        >
          <div style={{
            background: "white", borderRadius: 18,
            width: "100%", maxWidth: 560,
            maxHeight: "85vh", overflowY: "auto",
            boxShadow: "0 8px 40px rgba(0,0,0,0.18)",
            padding: "28px 28px 24px",
            fontFamily: "'Tajawal', sans-serif",
            direction: "rtl",
          }}>

            {/* ── هيدر المودال ── */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: "#2d3a10", margin: 0, flex: 1, lineHeight: 1.4 }}>
                {selectedEvent.title ?? "تفاصيل الفعالية"}
              </h2>
              <button
                onClick={closeModal}
                style={{
                  background: "#f0f0f0", border: "none", borderRadius: "50%",
                  width: 32, height: 32, fontSize: 16, cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  marginRight: 12, flexShrink: 0,
                }}
              >✕</button>
            </div>

            {selectedEvent._error ? (
              <p style={{ color: "#a09070", fontSize: 14 }}>تعذّر تحميل تفاصيل الفعالية.</p>
            ) : (
              <>
                {/* ── نوع الفعالية ── */}
                {selectedEvent.type && (
                  <span style={{
                    background: "#e8f0d0", color: "#4a6010",
                    borderRadius: 8, padding: "4px 12px",
                    fontSize: 12, fontWeight: 700,
                    display: "inline-block", marginBottom: 16,
                  }}>
                    {selectedEvent.type}
                  </span>
                )}

                {/* ── شبكة المعلومات الأساسية ── */}
                <div style={{
                  display: "grid", gridTemplateColumns: "1fr 1fr",
                  gap: 12, marginBottom: 16,
                }}>
                  {selectedEvent.event_date && (
                    <InfoBox icon="📅" label="التاريخ" value={selectedEvent.event_date} />
                  )}
                  {selectedEvent.event_time && (
                    <InfoBox icon="🕐" label="الوقت" value={selectedEvent.event_time?.substring(0, 5)} />
                  )}
                  {selectedEvent.hall && (
                    <InfoBox icon="📍" label="القاعة" value={selectedEvent.hall} />
                  )}
                  {selectedEvent.seats_report && (
                    <InfoBox
                      icon="🪑"
                      label="المقاعد المتاحة"
                      value={`${selectedEvent.seats_report.remaining_seats} / ${selectedEvent.seats_report.total_seats}`}
                      valueColor={selectedEvent.seats_report.remaining_seats === 0 ? "#e05050" : "#2e7d32"}
                    />
                  )}
                </div>

                {/* ── المؤلفون / المشاركون ── */}
                {selectedEvent.authors?.length > 0 && (
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ fontSize: 12, color: "#7a8a50", fontWeight: 700, marginBottom: 6 }}>
                      🎤 المشاركون
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {selectedEvent.authors.map((a, i) => (
                        <span key={i} style={{
                          background: "#f0f4e8", color: "#556B2F",
                          borderRadius: 20, padding: "3px 12px",
                          fontSize: 12, fontWeight: 600,
                        }}>
                          {a.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── وصف الفعالية ── */}
                {selectedEvent.description && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 12, color: "#7a8a50", fontWeight: 700, marginBottom: 6 }}>
                      📝 الوصف
                    </div>
                    <p style={{
                      fontSize: 13, color: "#444", lineHeight: 1.8,
                      margin: 0, background: "#fafcf5",
                      borderRadius: 8, padding: "10px 14px",
                    }}>
                      {selectedEvent.description}
                    </p>
                  </div>
                )}

                {/* ── تقييم الفعالية ── */}
                {selectedEvent.ratings_avg > 0 && (
                  <div style={{ fontSize: 13, color: "#7a8a50", marginBottom: 14 }}>
                    ⭐ التقييم: <strong style={{ color: "#2d3a10" }}>{selectedEvent.ratings_avg}</strong> / 5
                  </div>
                )}

                {/* ── فاصل ── */}
                <div style={{ borderTop: "1px solid #e8eed8", margin: "16px 0" }} />

                {/* ── معلومات الحجز ── */}
                <div style={{ fontSize: 12, color: "#a09070" }}>
                  📌 تاريخ التسجيل: {selectedEvent._bookingDate?.split("T")[0] ?? "—"}
                  <span style={{ marginRight: 16 }}>رقم الحجز: #{selectedEvent._bookingId}</span>
                </div>

                {/* ── زر إلغاء الحجز من داخل المودال ── */}
                <button
                  onClick={() => handleCancel(selectedEvent._bookingId, selectedEvent.title)}
                  style={{
                    marginTop: 20, width: "100%",
                    padding: "10px 0", borderRadius: 10, border: "none",
                    background: "#fee8e8", color: "#c03030",
                    fontSize: 14, fontWeight: 700, cursor: "pointer",
                    fontFamily: "'Tajawal', sans-serif",
                  }}
                >
                  إلغاء الحجز
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── مكوّن مساعد لعرض خانة معلومة واحدة ──
function InfoBox({ icon, label, value, valueColor }) {
  return (
    <div style={{
      background: "#f7f9f2", borderRadius: 10,
      padding: "10px 14px", border: "1px solid #e8eed8",
    }}>
      <div style={{ fontSize: 11, color: "#7a8a50", marginBottom: 3 }}>{icon} {label}</div>
      <div style={{ fontSize: 14, fontWeight: 700, color: valueColor ?? "#2d3a10" }}>{value}</div>
    </div>
  );
}