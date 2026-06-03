import { useNavigate } from "react-router-dom";
import { useBooks } from "../context/BooksContext";

const BASE_URL = "http://localhost:8000";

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

export default function HomePage() {
  const navigate = useNavigate();
  const { books, loadingBooks } = useBooks();
  const featured = books.slice(0, 4);

  return (
    <div>
      {/* Hero Section */}
      <div style={{ background: "rgba(255,255,255,0.60)", padding: "48px 32px", textAlign: "center", borderBottom: "1px solid rgba(74,96,16,0.12)" }}>
        <h1 style={{ fontSize: 36, fontWeight: 800, color: "#2d3a10", marginBottom: 12 }}>
          معرض إحياء للكتاب
        </h1>
        <p style={{ fontSize: 18, color: "#7a8a50", marginBottom: 32, maxWidth: 600, margin: "0 auto 32px" }}>
          اكتشف أفضل الكتب العربية والعالمية في معرض هذا العام
        </p>
        <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
          <button className="btn-primary" style={{ fontSize: 16, padding: "12px 32px" }} onClick={() => navigate("/books")}>
            تصفح الكتب
          </button>
          <button className="btn-secondary" style={{ fontSize: 16, padding: "12px 32px" }} onClick={() => navigate("/schedule")}>
            الفعاليات
          </button>
        </div>
      </div>

      <div className="page-container">
        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 16, marginBottom: 40 }}>
          {[
            { label: "كتاب متاح", value: loadingBooks ? "..." : books.length },
            { label: "دار نشر", value: 5 },
            { label: "فعالية", value: 8 },
            { label: "يوم من المعرض", value: 10 },
          ].map((s, i) => (
            <div key={i} style={{ background: "rgba(255,255,255,0.88)", borderRadius: 14, padding: "20px", textAlign: "center", boxShadow: "0 2px 12px rgba(74,96,16,0.10)" }}>
              <div style={{ fontSize: 32, fontWeight: 800, color: "#556B2F" }}>{s.value}</div>
              <div style={{ fontSize: 14, color: "#7a8a50", marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Featured Books */}
        <h2 style={{ fontSize: 22, fontWeight: 800, color: "#2d3a10", marginBottom: 20 }}>كتب مميزة</h2>
        {loadingBooks ? (
          <div style={{ textAlign: "center", padding: 40, color: "#7a8a50" }}>جاري تحميل الكتب...</div>
        ) : (
          <div className="books-grid">
            {featured.map(book => (
              <div key={book.id} className="book-card" onClick={() => navigate("/books", { state: { openBook: book.id } })}>
                <div className="book-cover-wrap">
                  <img src={getSafeCover(book.cover)} alt={book.title} onError={e => { e.target.src = bigbook; }} />
                </div>
                <div className="book-info">
                  <div className="book-title">{book.title}</div>
                  <div className="book-author">{book.authors?.[0]?.name || ""}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}