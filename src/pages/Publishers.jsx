import { useState, useEffect } from "react";
import { publishersAPI, booksAPI } from "../api";

// ── إذا عندك الصور uncommment هذين السطرين ──
// import pp from "../assets/pp.png";
// import bigbook from "../assets/bigbook.png";

const BASE_URL = "http://localhost:8000";

// fallback إذا ما في صور محلية
const pp = null;
const bigbook = null;

function getSafeCover(cover) {
  if (!cover) return bigbook;
  if (cover.startsWith("data:") || cover.startsWith("blob:")) return cover;
  if (cover.startsWith("http")) {
    if (cover.startsWith(BASE_URL)) return cover;
    return bigbook;
  }
  if (cover.startsWith("/storage/")) return `${BASE_URL}${cover}`;
  if (cover.startsWith("storage/")) return `${BASE_URL}/${cover}`;
  return `${BASE_URL}/storage/${cover}`;
}

// placeholder بدل صورة مفقودة
function AvatarPlaceholder({ size = 44, fontSize = 22 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: "linear-gradient(135deg, #c8d8a0, #8a9050)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize, flexShrink: 0, border: "2px solid #d0c8a8",
    }}>
      🏢
    </div>
  );
}

function BookCoverPlaceholder() {
  return (
    <div style={{
      width: "100%", height: "100%",
      background: "linear-gradient(135deg, #e8f0d0, #c8d8a0)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: 36,
    }}>
      📖
    </div>
  );
}

function PublisherBooksModal({ publisher, onClose }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [coverErrors, setCoverErrors] = useState({});

  useEffect(() => {
    booksAPI.getAll({ publisher_id: publisher.id })
      .then(data => {
        const raw = data?.data?.data ?? data?.data ?? data ?? [];
        const mapped = (Array.isArray(raw) ? raw : []).map(b => ({
          ...b,
          cover: b.cover_image ?? null,
          rating: parseFloat(b.avg_rating ?? b.rating ?? 0),
        }));
        setBooks(mapped);
      })
      .catch(() => setBooks([]))
      .finally(() => setLoading(false));
  }, [publisher.id]);

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth: 720, width: "95%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {publisher.logo_path ? (
              <img
                src={`${BASE_URL}/storage/${publisher.logo_path}`}
                alt={publisher.arabic_name}
                style={{ width: 44, height: 44, borderRadius: "50%", objectFit: "cover", border: "2px solid #d0c8a8" }}
                onError={e => { e.target.style.display = "none"; }}
              />
            ) : (
              <AvatarPlaceholder size={44} fontSize={22} />
            )}
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: "#2d3a10", margin: 0 }}>
                كتب {publisher.arabic_name}
              </h2>
              {publisher.english_name && (
                <div style={{ fontSize: 12, color: "#8a9050" }}>{publisher.english_name}</div>
              )}
            </div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: "#7a8a50" }}>✕</button>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: 40, color: "#7a8a50" }}>جاري تحميل الكتب...</div>
        ) : books.length === 0 ? (
          <div style={{ textAlign: "center", padding: 40, color: "#a09070", fontSize: 14 }}>
            لا توجد كتب لهذا الناشر حالياً
          </div>
        ) : (
          <>
            <div style={{ fontSize: 13, color: "#7a8a50", marginBottom: 16 }}>
              📚 {books.length} كتاب
            </div>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
              gap: 16,
              maxHeight: "60vh",
              overflowY: "auto",
              paddingLeft: 4,
            }}>
              {books.map(book => {
                const authorName = book.authors?.[0]?.name || "";
                const categoryName = book.categories?.[0]?.name || "";
                const coverSrc = getSafeCover(book.cover);
                return (
                  <div key={book.id} style={{
                    background: "rgba(255,255,255,0.9)",
                    borderRadius: 12,
                    border: "1.5px solid #e8e0c8",
                    overflow: "hidden",
                    transition: "box-shadow 0.2s",
                  }}
                    onMouseEnter={e => e.currentTarget.style.boxShadow = "0 4px 16px rgba(85,107,47,0.15)"}
                    onMouseLeave={e => e.currentTarget.style.boxShadow = "none"}
                  >
                    <div style={{ height: 160, overflow: "hidden", background: "#f5f2e8" }}>
                      {coverSrc && !coverErrors[book.id] ? (
                        <img
                          src={coverSrc}
                          alt={book.title}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          onError={() => setCoverErrors(prev => ({ ...prev, [book.id]: true }))}
                        />
                      ) : (
                        <BookCoverPlaceholder />
                      )}
                    </div>
                    <div style={{ padding: "10px 10px 12px" }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#2d3a10", marginBottom: 4, lineHeight: 1.4 }}>
                        {book.title}
                      </div>
                      {authorName && (
                        <div style={{ fontSize: 11, color: "#7a8a50", marginBottom: 4 }}>{authorName}</div>
                      )}
                      {categoryName && (
                        <span style={{
                          display: "inline-block",
                          background: "#f0f4e0", color: "#556B2F",
                          borderRadius: 12, padding: "2px 8px",
                          fontSize: 11, fontWeight: 600,
                        }}>{categoryName}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function Publishers() {
  const [publishers, setPublishers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selectedPublisher, setSelectedPublisher] = useState(null);
  const [logoErrors, setLogoErrors] = useState({});

  useEffect(() => {
    publishersAPI.getAll()
      .then(data => {
        const list = Array.isArray(data.data) ? data.data : (Array.isArray(data) ? data : []);
        setPublishers(list);
      })
      .catch(() => { setPublishers([]); setError(true); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="page-container" style={{ textAlign: "center", padding: 60, color: "#7a8a50" }}>
      جاري التحميل...
    </div>
  );

  if (error) return (
    <div className="page-container" style={{ textAlign: "center", padding: 60, color: "#c03030" }}>
      حدث خطأ أثناء تحميل دور النشر. تأكد من تشغيل الـ backend.
    </div>
  );

  if (publishers.length === 0) return (
    <div className="page-container" style={{ textAlign: "center", padding: 60, color: "#a09070" }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>🏢</div>
      <p>لا توجد دور نشر مسجلة حالياً</p>
    </div>
  );

  return (
    <div className="page-container">
      <h1 className="page-title">دور النشر</h1>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 20 }}>
        {publishers.map(pub => (
          <div
            key={pub.id}
            className="publisher-card"
            onClick={() => setSelectedPublisher(pub)}
            style={{ cursor: "pointer", transition: "filter 0.25s ease, transform 0.2s ease" }}
            onMouseEnter={e => { e.currentTarget.style.filter = "brightness(0.88)"; e.currentTarget.style.transform = "scale(0.98)"; }}
            onMouseLeave={e => { e.currentTarget.style.filter = "brightness(1)"; e.currentTarget.style.transform = "scale(1)"; }}
            onMouseDown={e => { e.currentTarget.style.filter = "brightness(0.78)"; }}
            onMouseUp={e => { e.currentTarget.style.filter = "brightness(0.88)"; }}
          >
            {pub.logo_path && !logoErrors[pub.id] ? (
              <img
                src={`${BASE_URL}/storage/${pub.logo_path}`}
                alt={pub.arabic_name}
                style={{ width: 72, height: 72, borderRadius: "50%", objectFit: "cover", marginBottom: 12, border: "2px solid #d0c8a8" }}
                onError={() => setLogoErrors(prev => ({ ...prev, [pub.id]: true }))}
              />
            ) : (
              <div style={{
                width: 72, height: 72, borderRadius: "50%", marginBottom: 12,
                background: "linear-gradient(135deg, #c8d8a0, #8a9050)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 30, border: "2px solid #d0c8a8",
              }}>
                🏢
              </div>
            )}
            <h3 style={{ fontSize: 16, fontWeight: 800, color: "#2d3a10", marginBottom: 2 }}>{pub.arabic_name}</h3>
            <div style={{ fontSize: 12, color: "#8a9050", marginBottom: 6 }}>{pub.english_name}</div>
            <span className="tag" style={{ marginBottom: 10, display: "inline-block" }}>{pub.description}</span>
            <div style={{ fontSize: 13, color: "#7a8a50", display: "flex", flexDirection: "column", gap: 6 }}>
              <div>📚 {pub.total_books_count ?? pub.books?.length ?? 0} كتاب</div>
              {pub.booth && <div>📍 جناح {pub.booth?.booth_number} — {pub.booth?.hall?.name}</div>}
              <div>📧 {pub.email}</div>
              <div style={{ fontSize: 11, color: "#a09070" }}>رقم الترخيص: {pub.license_number}</div>
            </div>
          </div>
        ))}
      </div>

      {selectedPublisher && (
        <PublisherBooksModal
          publisher={selectedPublisher}
          onClose={() => setSelectedPublisher(null)}
        />
      )}
    </div>
  );
}