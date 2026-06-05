import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useBooks } from "../context/BooksContext";
import { recommendationsAPI } from "../api";

const BASE_URL = "http://localhost:8000";

function StarRating({ value }) {
  const v = parseFloat(value) || 0;
  return (
    <span style={{ color: "#e8a020", fontSize: 14 }}>
      {"★".repeat(Math.round(v))}{"☆".repeat(5 - Math.round(v))}
      <span style={{ fontSize: 12, color: "#a09070", marginRight: 4 }}>
        {v ? v.toFixed(1) : "—"}
      </span>
    </span>
  );
}

function getBookCover(cover_image) {
  if (!cover_image) return null;
  if (cover_image.startsWith("data:") || cover_image.startsWith("blob:")) return cover_image;
  if (cover_image.startsWith("http")) return cover_image;
  if (cover_image.startsWith("/storage/")) return `${BASE_URL}${cover_image}`;
  if (cover_image.startsWith("storage/")) return `${BASE_URL}/${cover_image}`;
  return `${BASE_URL}/storage/${cover_image}`;
}

// ✅ تطبيع كتاب واحد — يدعم الشكل القديم والجديد
function normalizeBook(book) {
  if (!book) return null;

  // المؤلفون — إما مصفوفة objects أو string مباشر
  let authors = [];
  if (Array.isArray(book.authors)) {
    authors = book.authors;
  } else if (typeof book.author === "string") {
    
  }

  // التصنيفات
  let categories = [];
  if (Array.isArray(book.categories)) {
    categories = book.categories;
  } else if (typeof book.category === "string") {
   
  }

  // دور النشر
  let publishers = [];
  if (Array.isArray(book.publishers)) {
    publishers = book.publishers;
  } else if (typeof book.publisher === "string") {
   
  }

  return {
    ...book,
    authors,
    categories,
    publishers,
    cover_image: book.cover_image ?? book.cover ?? null,
    avg_rating:  book.avg_rating ?? book.book_ratings_avg_rating_value ?? 0,
    book_ratings_avg_rating_value: book.book_ratings_avg_rating_value ?? book.avg_rating ?? 0,
    book_ratings_count: book.book_ratings_count ?? 0,
  };
}

function normalizeBooks(raw) {
  if (!raw) return [];
  const arr = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : [];
  return arr.map(normalizeBook).filter(Boolean);
}

function normalizeResponse(res) {
  if (!res) return { personalized: false, popular_books: [], based_on_history: [], similar_users: [] };

  // شكل 1: مباشر { personalized, popular_books, ... }
  if (res.popular_books !== undefined || res.based_on_history !== undefined) {
    return {
      personalized:     res.personalized ?? false,
      popular_books:    normalizeBooks(res.popular_books),
      based_on_history: normalizeBooks(res.based_on_history),
      similar_users:    normalizeBooks(res.similar_users),
    };
  }

  // شكل 2: { data: { popular_books, ... } }
  if (res.data?.popular_books !== undefined) {
    return {
      personalized:     res.data.personalized ?? false,
      popular_books:    normalizeBooks(res.data.popular_books),
      based_on_history: normalizeBooks(res.data.based_on_history),
      similar_users:    normalizeBooks(res.data.similar_users),
    };
  }

  // شكل 3: مصفوفة مباشرة
  if (Array.isArray(res)) {
    return { personalized: false, popular_books: normalizeBooks(res), based_on_history: [], similar_users: [] };
  }

  // شكل 4: { data: [...] }
  if (Array.isArray(res?.data)) {
    return { personalized: false, popular_books: normalizeBooks(res.data), based_on_history: [], similar_users: [] };
  }

  return { personalized: false, popular_books: [], based_on_history: [], similar_users: [] };
}

// ─── BookDetailModal ──────────────────────────────────────────
function BookDetailModal({ book, onClose }) {
  const cover = getBookCover(book.cover_image);
  const [imgError, setImgError] = useState(false);

  const authors    = book.authors?.map(a => a.name).filter(Boolean).join("، ") || "غير محدد";
  const categories = book.categories?.map(c => c.name).filter(Boolean).join("، ") || "";
  const publishers = book.publishers?.map(p => p.arabic_name ?? p.name).filter(Boolean).join("، ") || "";

  return (
    <div onClick={e => e.target === e.currentTarget && onClose()} style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 9999, padding: 16,
    }}>
      <div style={{
        background: "white", borderRadius: 20, width: "100%", maxWidth: 600,
        maxHeight: "90vh", overflowY: "auto",
        boxShadow: "0 20px 60px rgba(0,0,0,0.3)", direction: "rtl",
      }}>
        {/* Header */}
        <div style={{
          background: "linear-gradient(135deg, #556B2F, #a0c060)",
          padding: "16px 20px", borderRadius: "20px 20px 0 0",
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: "white", flex: 1, marginLeft: 12 }}>
            {book.title}
          </h2>
          <button onClick={onClose} style={{
            background: "rgba(255,255,255,0.2)", border: "none", color: "white",
            width: 32, height: 32, borderRadius: "50%", fontSize: 18, cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>✕</button>
        </div>

        {/* Body */}
        <div style={{ padding: 24, display: "flex", gap: 20, flexWrap: "wrap" }}>
          <div style={{
            width: 140, height: 200, borderRadius: 12, overflow: "hidden",
            background: "#f0f4e8", flexShrink: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 16px rgba(74,96,16,0.2)",
          }}>
            {cover && !imgError
              ? <img src={cover} alt={book.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={() => setImgError(true)} />
              : <span style={{ fontSize: 56, opacity: 0.3 }}>📚</span>
            }
          </div>

          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ fontSize: 14, color: "#7a8a50", marginBottom: 8 }}>
              المؤلف: <strong style={{ color: "#2d3a10" }}>{authors}</strong>
            </div>
            {publishers && (
              <div style={{ fontSize: 14, color: "#7a8a50", marginBottom: 8 }}>
                دار النشر: <strong style={{ color: "#2d3a10" }}>{publishers}</strong>
              </div>
            )}
            {categories && (
              <div style={{ fontSize: 14, color: "#7a8a50", marginBottom: 8 }}>
                التصنيف: <strong style={{ color: "#2d3a10" }}>{categories}</strong>
              </div>
            )}
            {book.publication_year && (
              <div style={{ fontSize: 14, color: "#7a8a50", marginBottom: 8 }}>
                سنة النشر: <strong style={{ color: "#2d3a10" }}>{book.publication_year}</strong>
              </div>
            )}
            {book.language && (
              <div style={{ fontSize: 14, color: "#7a8a50", marginBottom: 8 }}>
                اللغة: <strong style={{ color: "#2d3a10" }}>
                  {book.language === "ar" ? "العربية"
                    : book.language === "en" ? "الإنجليزية"
                    : book.language}
                </strong>
              </div>
            )}
            <div style={{ marginTop: 4 }}>
              <StarRating value={book.avg_rating} />
            </div>
            {book.book_ratings_count > 0 && (
              <div style={{ fontSize: 12, color: "#a09070", marginTop: 4 }}>
                {book.book_ratings_count} تقييم
              </div>
            )}
          </div>
        </div>

        {book.description && (
          <div style={{ padding: "0 24px 24px" }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#4a6010", marginBottom: 8 }}>نبذة عن الكتاب:</div>
            <p style={{ fontSize: 13, color: "#555", lineHeight: 1.8, margin: 0, background: "#f8faf0", borderRadius: 10, padding: "12px 14px" }}>
              {book.description}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── BookCard ─────────────────────────────────────────────────
function BookCard({ book, badge, rank, onClick }) {
  const cover   = getBookCover(book.cover_image);
  const authors = book.authors?.map(a => a.name).filter(Boolean).join("، ") || "";
  const [imgError, setImgError] = useState(false);

  return (
    <div onClick={onClick} style={{
      background: "rgba(255,255,255,0.92)", borderRadius: 16, overflow: "hidden",
      boxShadow: "0 4px 18px rgba(74,96,16,0.12)", border: "1px solid rgba(74,96,16,0.08)",
      transition: "transform 0.2s, box-shadow 0.2s", cursor: "pointer",
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 8px 28px rgba(74,96,16,0.22)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 18px rgba(74,96,16,0.12)"; }}
    >
      {/* Badge bar */}
      <div style={{ background: "linear-gradient(135deg, #556B2F, #a0c060)", padding: "6px 12px", display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ fontSize: 14 }}>{badge}</span>
        {rank && (
          <span style={{ marginRight: "auto", background: "rgba(255,255,255,0.25)", color: "white", borderRadius: 6, padding: "1px 8px", fontSize: 11, fontWeight: 700 }}>
            #{rank}
          </span>
        )}
      </div>

      {/* Cover */}
      <div style={{ height: 180, overflow: "hidden", background: "#f0f4e8", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {cover && !imgError
          ? <img src={cover} alt={book.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={() => setImgError(true)} />
          : <span style={{ fontSize: 56, opacity: 0.3 }}>📚</span>
        }
      </div>

      {/* Info */}
      <div style={{ padding: "12px 14px" }}>
        <div style={{ fontWeight: 700, color: "#2d3a10", fontSize: 13, marginBottom: 4, lineHeight: 1.4 }}>
          {book.title}
        </div>
        {authors && (
          <div style={{ fontSize: 12, color: "#556B2F", marginBottom: 6 }}>✍️ {authors}</div>
        )}
        {book.categories?.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 6 }}>
            {book.categories.slice(0, 2).map((c, i) => (
              <span key={c.id ?? i} style={{ background: "#e8f0d0", color: "#4a6010", borderRadius: 6, padding: "2px 7px", fontSize: 10 }}>
                {c.name}
              </span>
            ))}
          </div>
        )}
        <StarRating value={book.avg_rating} />
        {book.book_ratings_count > 0 && (
          <div style={{ fontSize: 11, color: "#a09070", marginTop: 2 }}>
            {book.book_ratings_count} تقييم
          </div>
        )}
        <div style={{ fontSize: 11, color: "#a0c060", marginTop: 6, fontWeight: 600 }}>
          اضغط لعرض التفاصيل ←
        </div>
      </div>
    </div>
  );
}

// ─── Recommendations Page ─────────────────────────────────────
export default function Recommendations() {
  const { currentUser } = useAuth();
  const { books: allBooks } = useBooks();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");
  const [selectedBook, setSelectedBook] = useState(null);

  // دمج بيانات الكتاب من BooksContext (يحتوي على نفس cover بالضبط كصفحة الكتب)
  const enrichBook = (book) => {
    const found = allBooks.find(b => b.id === book.id);
    if (found) return { ...book, cover_image: found.cover ?? book.cover_image };
    return book;
  };

  useEffect(() => { fetchRecommendations(); }, []);

  const fetchRecommendations = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await recommendationsAPI.get();
      const normalized = normalizeResponse(res);
      setData({
        ...normalized,
        popular_books:    normalized.popular_books.map(enrichBook),
        based_on_history: normalized.based_on_history.map(enrichBook),
        similar_users:    normalized.similar_users.map(enrichBook),
      });
    } catch (e) {
      setError("تعذر تحميل التوصيات: " + e.message);
    }
    setLoading(false);
  };

  if (loading) return (
    <div className="page-container" style={{ textAlign: "center", padding: 60, color: "#7a8a50" }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>🤖</div>
      <p>جاري تحليل اهتماماتك وإعداد التوصيات...</p>
    </div>
  );

  const SectionTitle = ({ icon, title, count }) => (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20, marginTop: 32 }}>
      <span style={{ fontSize: 28 }}>{icon}</span>
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "#2d3a10" }}>{title}</h2>
      {count > 0 && (
        <span style={{ background: "#e8f0d0", color: "#4a6010", borderRadius: 8, padding: "3px 10px", fontSize: 13, fontWeight: 700 }}>
          {count}
        </span>
      )}
    </div>
  );

  const hasContent = data && (
    data.popular_books.length > 0 ||
    data.based_on_history.length > 0 ||
    data.similar_users.length > 0
  );

  return (
    <div className="page-container">
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">🤖 الكتب الموصى بها</h1>
        <p style={{ color: "#7a8a50", fontSize: 14, margin: 0 }}>
          {data?.personalized
            ? "توصيات مخصصة لك بناءً على تاريخ قراءتك وتقييماتك"
            : "اكتشف أفضل الكتب التي يقترحها نظامنا الذكي"}
        </p>
      </div>

      {error && (
        <div style={{ padding: "14px 18px", background: "#fee8e8", borderRadius: 12, color: "#c03030", marginBottom: 20 }}>
          {error}
          <button onClick={fetchRecommendations} style={{ marginRight: 12, padding: "4px 12px", borderRadius: 6, border: "none", background: "#c03030", color: "white", cursor: "pointer", fontFamily: "'Tajawal',sans-serif", fontSize: 12 }}>
            إعادة المحاولة
          </button>
        </div>
      )}

      {data?.popular_books?.length > 0 && (
        <>
          <SectionTitle icon="🔥" title="الأكثر رواجاً" count={data.popular_books.length} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
            {data.popular_books.map((book, i) => (
              <BookCard key={book.id ?? i} book={book} badge="🔥 رواج" rank={i < 3 ? i + 1 : null} onClick={() => setSelectedBook(book)} />
            ))}
          </div>
        </>
      )}

      {data?.based_on_history?.length > 0 && (
        <>
          <SectionTitle icon="✨" title="موصى به لك" count={data.based_on_history.length} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
            {data.based_on_history.map((book, i) => (
              <BookCard key={book.id ?? i} book={book} badge="✨ مناسب لك" onClick={() => setSelectedBook(book)} />
            ))}
          </div>
        </>
      )}

      {data?.similar_users?.length > 0 && (
        <>
          <SectionTitle icon="👥" title="قرأه قراء يشبهونك" count={data.similar_users.length} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
            {data.similar_users.map((book, i) => (
              <BookCard key={book.id ?? i} book={book} badge="👥 مشترك" onClick={() => setSelectedBook(book)} />
            ))}
          </div>
        </>
      )}

      {!hasContent && !error && (
        <div className="empty-state">
          <div style={{ fontSize: 64, marginBottom: 16 }}>🤖</div>
          <p style={{ fontSize: 16, fontWeight: 600, color: "#2d3a10" }}>لا توجد توصيات حالياً</p>
          <p style={{ fontSize: 14, color: "#7a8a50" }}>
            {currentUser
              ? "قيّم بعض الكتب لنتمكن من تقديم توصيات مناسبة لك"
              : "سجّل دخولك لتحصل على توصيات مخصصة"}
          </p>
        </div>
      )}

      {selectedBook && (
        <BookDetailModal book={selectedBook} onClose={() => setSelectedBook(null)} />
      )}
    </div>
  );
}