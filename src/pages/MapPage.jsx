import { useState, useEffect } from "react";
import { mapAPI, boothsAPI } from "../api";
import { useBooks } from "../context/BooksContext";
import { useAuth } from "../context/AuthContext";
import map from "../assets/map.jpg";

// ── دالة مساعدة: تحديد لون الجناح بناءً على booking_status فقط ──
function getBoothStyle(booth) {
  const status = booth.booking_status;

  if (status === "approved") {
    return {
      background: "#fde8e8",
      borderColor: "#e05050",
      labelColor: "#c0392b",
      statusText: "محجوز",
      statusBg: "#e05050",
      clickable: false,
    };
  }

  if (status === "pending") {
    return {
      background: "#fff3e0",
      borderColor: "#f57c00",
      labelColor: "#e65100",
      statusText: "قيد الانتظار",
      statusBg: "#f57c00",
      clickable: false,
    };
  }

  // شاغر ومتاح (null / rejected / غير محدد)
  return {
    background: "#e8f5e9",
    borderColor: "#66bb6a",
    labelColor: "#2e7d32",
    statusText: "متاح",
    statusBg: "#4caf50",
    clickable: true,
  };
}

// ── مودال تأكيد طلب حجز الجناح من الخريطة ──
function BookBoothModal({ booth, publisherId, onClose, onSuccess }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleConfirm = async () => {
    setError("");
    setSubmitting(true);
    try {
      await boothsAPI.update(booth.id, {
        publisher_id:   publisherId,
        booking_status: "pending",
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || "حدث خطأ أثناء إرسال الطلب");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 1000, padding: 16,
    }}>
      <div style={{
        background: "#fff", borderRadius: 18, padding: 32,
        width: "100%", maxWidth: 420,
        boxShadow: "0 8px 40px rgba(0,0,0,0.18)",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "#2d3a10", margin: 0 }}>
            🏪 طلب حجز جناح
          </h2>
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: "#888" }}
          >✕</button>
        </div>

        <div style={{
          background: "#e8f5e9", border: "1px solid #66bb6a",
          borderRadius: 10, padding: "14px 16px", marginBottom: 20,
        }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: "#2d3a10", marginBottom: 4 }}>
            جناح #{booth.booth_number}
          </div>
          {booth.hall?.name && (
            <div style={{ fontSize: 13, color: "#7a8a50" }}>
              📍 {booth.hall.name}
            </div>
          )}
          {booth.location_description && (
            <div style={{ fontSize: 12, color: "#888", marginTop: 4 }}>
              {booth.location_description}
            </div>
          )}
        </div>

        <div style={{
          background: "#fff8e8", border: "1px solid #D6B85A",
          borderRadius: 8, padding: "10px 14px", marginBottom: 20,
          fontSize: 13, color: "#7a5a00",
        }}>
          ملاحظة: سيتم إرسال طلب الحجز للمراجعة من قبل الإدارة قبل التأكيد النهائي.
        </div>

        {error && (
          <div style={{
            background: "#fee8e8", border: "1px solid #e05050",
            borderRadius: 8, padding: "10px 14px", marginBottom: 14,
            fontSize: 13, color: "#c03030",
          }}>
            ⚠️ {error}
          </div>
        )}

        <div style={{ display: "flex", gap: 12 }}>
          <button
            className="btn-primary"
            style={{ flex: 1, fontSize: 15, padding: "11px", opacity: submitting ? 0.7 : 1 }}
            onClick={handleConfirm}
            disabled={submitting}
          >
            {submitting ? "⏳ جاري الإرسال..." : "📨 إرسال طلب الحجز"}
          </button>
          <button
            onClick={onClose}
            style={{
              flex: 1, fontSize: 15, padding: "11px", borderRadius: 10,
              border: "1.5px solid #d0d8b0", background: "#fafaf8",
              color: "#888", cursor: "pointer",
              fontFamily: "'Tajawal', sans-serif",
            }}
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MapPage() {
  const { halls, fetchHalls } = useBooks();
  const { isPublisher, currentUser } = useAuth();
  const [search, setSearch]       = useState("");
  const [results, setResults]     = useState([]);
  const [loading, setLoading]     = useState(false);
  const [searching, setSearching] = useState(false);
  const [searchMsg, setSearchMsg] = useState("");
  const [highlighted, setHighlighted] = useState(null);
  const [selectedBooth, setSelectedBooth] = useState(null); // للمودال
  const [bookingSuccess, setBookingSuccess] = useState("");

  useEffect(() => {
    setLoading(true);
    fetchHalls().finally(() => setLoading(false));
  }, []);

  const handleSearch = async () => {
    if (!search.trim()) return;
    setSearching(true);
    setSearchMsg("");
    setResults([]);
    setHighlighted(null);
    try {
      const res = await mapAPI.search(search.trim());
      const raw = res?.data ?? res ?? [];
      const list = Array.isArray(raw) ? raw : [];
      setResults(list);
      if (list.length === 0) {
        setSearchMsg("لم يتم العثور على نتائج مطابقة.");
      } else {
        setHighlighted(list[0]?.id);
      }
    } catch (err) {
      setSearchMsg(err.message || "لم يتم العثور على نتائج مطابقة.");
    } finally {
      setSearching(false);
    }
  };

  // معالج الضغط على جناح متاح (للناشر فقط)
  const handleBoothClick = (booth, style) => {
    if (!style.clickable) return;
    if (!isPublisher()) return;
    setBookingSuccess("");
    setSelectedBooth(booth);
  };

  const handleBookingSuccess = () => {
    setBookingSuccess("✅ تم إرسال طلب الحجز بنجاح! سيتم مراجعته من الإدارة.");
    fetchHalls(); // تحديث البيانات
    setTimeout(() => setBookingSuccess(""), 5000);
  };

  return (
    <div className="page-container">
      <h1 className="page-title">خريطة المعرض</h1>

      {/* مودال تأكيد الحجز */}
      {selectedBooth && (
        <BookBoothModal
          booth={selectedBooth}
          publisherId={currentUser?.publisher_id}
          onClose={() => setSelectedBooth(null)}
          onSuccess={handleBookingSuccess}
        />
      )}

      {/* رسالة نجاح الحجز */}
      {bookingSuccess && (
        <div style={{
          background: "#e8f5e9", border: "1px solid #66bb6a", borderRadius: 10,
          padding: "12px 18px", marginBottom: 16,
          fontSize: 14, color: "#2e7d32", fontWeight: 600,
        }}>
          {bookingSuccess}
        </div>
      )}

      {/* صورة الخريطة */}
      <div style={{
        background: "rgba(255,255,255,0.90)", borderRadius: 16,
        overflow: "hidden", boxShadow: "0 2px 16px rgba(74,96,16,0.10)",
        marginBottom: 24, minHeight: 200,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <img
          src={map}
          alt="خريطة المعرض"
          style={{ width: "100%", height: "auto", display: "block", maxHeight: "80vh", objectFit: "contain" }}
          onError={e => {
            e.target.style.display = "none";
            e.target.parentElement.innerHTML =
              '<div style="padding:40px;text-align:center;color:#a09070;font-size:14px">⚠️ تعذّر تحميل صورة الخريطة</div>';
          }}
        />
      </div>

      {/* مفتاح الألوان */}
      <div style={{
        background: "rgba(255,255,255,0.90)", borderRadius: 14,
        padding: "16px 24px", marginBottom: 24,
        boxShadow: "0 2px 12px rgba(74,96,16,0.08)",
        display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center",
      }}>
        <span style={{ fontWeight: 700, fontSize: 13, color: "#2d3a10" }}>مفتاح الألوان:</span>
        {[
          { color: "#e8f5e9", border: "#66bb6a", label: "🟢 شاغر ومتاح" + (isPublisher() ? " (اضغط للحجز)" : "") },
          { color: "#fff3e0", border: "#f57c00", label: "🟠 قيد الانتظار" },
          { color: "#fde8e8", border: "#e05050", label: "🔴 محجوز" },
        ].map(item => (
          <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{
              width: 20, height: 20, borderRadius: 4,
              background: item.color, border: `2px solid ${item.border}`,
            }} />
            <span style={{ fontSize: 12, color: "#444" }}>{item.label}</span>
          </div>
        ))}
      </div>

      {/* تلميح للناشر */}
      {isPublisher() && (
        <div style={{
          background: "#e8f0d0", border: "1px solid #a8c060",
          borderRadius: 10, padding: "10px 16px", marginBottom: 16,
          fontSize: 13, color: "#4a6010",
        }}>
          💡 <strong>ناشر:</strong> اضغط على أي جناح أخضر (متاح) لتقديم طلب حجزه.
        </div>
      )}

      {/* شريط البحث */}
      <div style={{
        background: "rgba(255,255,255,0.90)", borderRadius: 14,
        padding: "20px 24px", marginBottom: 24,
        boxShadow: "0 2px 12px rgba(74,96,16,0.08)",
      }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, color: "#2d3a10", marginBottom: 12 }}>
          🔍 ابحث عن دار نشر أو جناح
        </h3>
        <div style={{ display: "flex", gap: 10 }}>
          <input
            className="form-input"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="اسم دار النشر أو رقم الجناح (مثل: A1)..."
            onKeyDown={e => e.key === "Enter" && handleSearch()}
            style={{ flex: 1 }}
          />
          <button
            className="btn-primary"
            onClick={handleSearch}
            disabled={searching}
            style={{ padding: "0 20px", opacity: searching ? 0.7 : 1 }}
          >
            {searching ? "جاري البحث..." : "بحث"}
          </button>
        </div>

        {searchMsg && (
          <p style={{ color: "#a09070", fontSize: 13, marginTop: 10 }}>{searchMsg}</p>
        )}

        {results.length > 0 && (
          <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
            <p style={{ fontSize: 12, color: "#7a8a50", marginBottom: 4 }}>
              ✅ تم العثور على {results.length} نتيجة
            </p>
            {results.map(booth => (
              <div
                key={booth.id}
                onClick={() => setHighlighted(booth.id)}
                style={{
                  background: highlighted === booth.id ? "#d4edda" : "#e8f0d0",
                  borderRadius: 10, padding: "10px 14px",
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  border: highlighted === booth.id ? "2px solid #28a745" : "1px solid transparent",
                  cursor: "pointer", transition: "all 0.2s",
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: "#2d3a10" }}>
                    {booth.publisher?.arabic_name ?? `جناح ${booth.booth_number}`}
                  </div>
                  <div style={{ fontSize: 12, color: "#7a8a50" }}>
                    📍 جناح {booth.booth_number} — {booth.hall?.name ?? ""}
                    {booth.x_coordinate && booth.y_coordinate && (
                      <span style={{ marginRight: 8, color: "#4a6010" }}>
                        ({booth.x_coordinate}, {booth.y_coordinate})
                      </span>
                    )}
                  </div>
                </div>
                <span style={{
                  background: "#556B2F", color: "white", borderRadius: 8,
                  padding: "4px 12px", fontSize: 12, fontWeight: 700,
                }}>
                  محجوز ✔
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* قائمة القاعات والأجنحة مع التلوين الثلاثي */}
      {loading ? (
        <div style={{ textAlign: "center", padding: 40, color: "#7a8a50" }}>
          جاري تحميل بيانات المعرض...
        </div>
      ) : halls.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {halls.map(hall => (
            <div key={hall.id} style={{
              background: "rgba(255,255,255,0.90)", borderRadius: 14, padding: "18px 20px",
              boxShadow: "0 2px 12px rgba(74,96,16,0.08)",
            }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: "#2d3a10", marginBottom: 12 }}>
                🏛️ {hall.name}
              </h3>
              {hall.booths?.length > 0 ? (
                <div style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
                  gap: 8,
                }}>
                  {hall.booths.map(booth => {
                    const style = getBoothStyle(booth);
                    const isHighlighted = highlighted === booth.id;
                    const isClickableForPublisher = style.clickable && isPublisher();
                    return (
                      <div
                        key={booth.id}
                        title={
                          isClickableForPublisher
                            ? "اضغط لطلب حجز هذا الجناح"
                            : !style.clickable
                            ? "هذا الجناح غير متاح للحجز"
                            : "جناح متاح"
                        }
                        onClick={() => handleBoothClick(booth, style)}
                        style={{
                          background: isHighlighted ? "#d4edda" : style.background,
                          borderRadius: 8,
                          padding: "8px 12px",
                          fontSize: 13,
                          border: `2px solid ${isHighlighted ? "#28a745" : style.borderColor}`,
                          cursor: isClickableForPublisher ? "pointer" : (!style.clickable ? "not-allowed" : "default"),
                          opacity: style.clickable ? 1 : 0.85,
                          transition: "all 0.2s",
                          boxShadow: isHighlighted
                            ? "0 0 0 3px rgba(40,167,69,0.3)"
                            : isClickableForPublisher
                            ? "0 2px 8px rgba(76,175,80,0.2)"
                            : "none",
                          position: "relative",
                        }}
                      >
                        <div style={{ fontWeight: 700, color: "#2d3a10" }}>
                          جناح {booth.booth_number}
                        </div>

                        {/* اسم دار النشر */}
                        <div style={{ color: style.labelColor, fontSize: 12, marginTop: 2 }}>
                          {booth.booking_status === "approved" && booth.publisher?.arabic_name
                            ? booth.publisher.arabic_name
                            : booth.booking_status === "pending"
                            ? "قيد المراجعة"
                            : "شاغر"}
                        </div>

                        {/* شارة الحالة */}
                        <span style={{
                          display: "inline-block",
                          marginTop: 6,
                          background: style.statusBg,
                          color: "white",
                          borderRadius: 6,
                          padding: "2px 8px",
                          fontSize: 11,
                          fontWeight: 700,
                        }}>
                          {style.statusText}
                        </span>

                        {/* أيقونة الحجز للناشر */}
                        {isClickableForPublisher && (
                          <div style={{
                            position: "absolute", top: 6, left: 6,
                            fontSize: 14, opacity: 0.7,
                          }}>
                            🏪
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p style={{ color: "#a09070", fontSize: 13 }}>لا توجد أجنحة مسجلة</p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div style={{ background: "rgba(255,255,255,0.90)", borderRadius: 14, padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: "#2d3a10", marginBottom: 16 }}>
            مفتاح الخريطة
          </h3>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: 12,
          }}>
            {[
              { letter: "A", color: "#556B2F", label: "قاعة الكتب العربية" },
              { letter: "B", color: "#D6B85A", label: "قاعة الكتب الأجنبية" },
              { letter: "C", color: "#8a5a30", label: "قاعة الفعاليات" },
              { letter: "D", color: "#4a6010", label: "منطقة المطاعم" },
            ].map(z => (
              <div key={z.letter} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 8, background: z.color,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "white", fontWeight: 800,
                }}>{z.letter}</div>
                <span style={{ fontSize: 13, color: "#444" }}>{z.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
