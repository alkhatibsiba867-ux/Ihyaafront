import { useState, useEffect } from "react";
import { mapAPI } from "../api";
import map from "../assets/map.jpg";

// ── دالة مساعدة: تحديد لون الجناح بناءً على booking_status ──
function getBoothStyle(booth) {
  const status = booth.booking_status;
  const hasPublisher = !!booth.publisher_id;

  if (hasPublisher && status === "approved") {
    // 🔴 محجوز ومثبت
    return {
      background: "#fde8e8",
      borderColor: "#e05050",
      labelColor: "#c0392b",
      statusText: "محجوز",
      statusBg: "#e05050",
      clickable: false,
    };
  }

  if (hasPublisher && status === "pending") {
    // 🟡 قيد الانتظار
    return {
      background: "#fff8e1",
      borderColor: "#f0b429",
      labelColor: "#7a6010",
      statusText: "قيد الانتظار",
      statusBg: "#f0b429",
      clickable: false,
    };
  }

  // 🟢 شاغر ومتاح (null / rejected / لا يوجد publisher)
  return {
    background: "#e8f5e9",
    borderColor: "#66bb6a",
    labelColor: "#2e7d32",
    statusText: "متاح",
    statusBg: "#4caf50",
    clickable: true,
  };
}

export default function MapPage() {
  const [halls, setHalls]         = useState([]);
  const [search, setSearch]       = useState("");
  const [results, setResults]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [searching, setSearching] = useState(false);
  const [searchMsg, setSearchMsg] = useState("");
  const [highlighted, setHighlighted] = useState(null); // للتمييز بعد البحث

  // ✅ جلب مخطط المعرض عند التحميل (getMapOverview)
  useEffect(() => {
    mapAPI.getOverview()
      .then(res => {
        const raw = res?.data ?? res ?? [];
        setHalls(Array.isArray(raw) ? raw : []);
      })
      .catch(() => setHalls([]))
      .finally(() => setLoading(false));
  }, []);

  // ✅ البحث الذكي (searchPublisherLocation)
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
        // إضاءة أول نتيجة تلقائياً
        setHighlighted(list[0]?.id);
      }
    } catch (err) {
      setSearchMsg(err.message || "لم يتم العثور على نتائج مطابقة.");
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="page-container">
      <h1 className="page-title">خريطة المعرض</h1>

      {/* ── صورة الخريطة ── */}
      <div style={{
        background: "rgba(255,255,255,0.90)", borderRadius: 16,
        overflow: "hidden", boxShadow: "0 2px 16px rgba(74,96,16,0.10)",
        marginBottom: 24,
      }}>
        <img
          src={map}
          alt="خريطة المعرض"
          style={{ width: "100%", display: "block" }}
          onError={e => { e.target.style.display = "none"; }}
        />
      </div>

      {/* ── مفتاح الألوان ── */}
      <div style={{
        background: "rgba(255,255,255,0.90)", borderRadius: 14,
        padding: "16px 24px", marginBottom: 24,
        boxShadow: "0 2px 12px rgba(74,96,16,0.08)",
        display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center",
      }}>
        <span style={{ fontWeight: 700, fontSize: 13, color: "#2d3a10" }}>مفتاح الألوان:</span>
        {[
          { color: "#e8f5e9", border: "#66bb6a", label: "🟢 شاغر ومتاح" },
          { color: "#fff8e1", border: "#f0b429", label: "🟡 قيد الانتظار" },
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

      {/* ── شريط البحث ── */}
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

        {/* رسالة عدم وجود نتائج */}
        {searchMsg && (
          <p style={{ color: "#a09070", fontSize: 13, marginTop: 10 }}>{searchMsg}</p>
        )}

        {/* نتائج البحث */}
        {results.length > 0 && (
          <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
            <p style={{ fontSize: 12, color: "#7a8a50", marginBottom: 4 }}>
              ✅ تم العثور على {results.length} نتيجة — يتم عرضها فقط للأجنحة المحجوزة نهائياً (approved)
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

      {/* ── قائمة القاعات والأجنحة مع التلوين الثلاثي ── */}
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
                    return (
                      <div
                        key={booth.id}
                        title={!style.clickable ? "هذا الجناح غير متاح للحجز" : "جناح متاح"}
                        style={{
                          background: isHighlighted ? "#d4edda" : style.background,
                          borderRadius: 8,
                          padding: "8px 12px",
                          fontSize: 13,
                          border: `2px solid ${isHighlighted ? "#28a745" : style.borderColor}`,
                          cursor: style.clickable ? "pointer" : "not-allowed",
                          opacity: style.clickable ? 1 : 0.85,
                          transition: "all 0.2s",
                          boxShadow: isHighlighted ? "0 0 0 3px rgba(40,167,69,0.3)" : "none",
                          position: "relative",
                        }}
                      >
                        <div style={{ fontWeight: 700, color: "#2d3a10" }}>
                          جناح {booth.booth_number}
                        </div>

                        {/* اسم دار النشر يظهر فقط إذا كان approved */}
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
        /* fallback إذا لم تعد بيانات من API */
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