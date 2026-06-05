import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useBooks } from "../context/BooksContext";
import { useAuth } from "../context/AuthContext";

const BASE_URL = "http://localhost:8000";

function getBookCover(cover) {
  if (!cover) return null;
  if (cover.startsWith("data:") || cover.startsWith("blob:")) return cover;
  if (cover.startsWith("http")) {
    if (cover.startsWith(BASE_URL)) return cover;
    return null;
  }
  if (cover.startsWith("/storage/")) return `${BASE_URL}${cover}`;
  if (cover.startsWith("storage/")) return `${BASE_URL}/${cover}`;
  return `${BASE_URL}/storage/${cover}`;
}

function BookDetailModal({ book, onClose, onRemove }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
  }, []);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 250);
  };

  return (
    <div
      onClick={e => e.target === e.currentTarget && handleClose()}
      style={{
        position: "fixed", inset: 0, zIndex: 1000,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: visible ? "rgba(0,0,0,0.45)" : "rgba(0,0,0,0)",
        transition: "background 0.25s ease",
        padding: "20px",
      }}
    >
      <div style={{
        background: "white", borderRadius: 20, maxWidth: 480, width: "100%",
        maxHeight: "85vh", overflow: "auto",
        boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
        transform: visible ? "translateY(0) scale(1)" : "translateY(40px) scale(0.95)",
        opacity: visible ? 1 : 0,
        transition: "transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.25s ease",
      }}>
        <div style={{
          position: "relative", height: 220,
          background: "linear-gradient(135deg, #556B2F, #a0c060)",
          overflow: "hidden",
        }}>
          <img
            src={getBookCover(book.cover) || bigbook}
            alt={book.title}
            onError={e => { e.target.src = bigbook; }}
            style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.35 }}
          />
          <div style={{
            position: "absolute", bottom: -30, right: 24,
            width: 90, height: 130, borderRadius: 8, overflow: "hidden",
            boxShadow: "0 8px 24px rgba(0,0,0,0.35)", border: "3px solid white",
          }}>
            <img
              src={getBookCover(book.cover) || bigbook}
              alt={book.title}
              onError={e => { e.target.src = bigbook; }}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
          <button
            onClick={handleClose}
            style={{
              position: "absolute", top: 12, left: 12,
              background: "rgba(255,255,255,0.85)", border: "none",
              borderRadius: "50%", width: 32, height: 32,
              fontSize: 16, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            }}
          >✕</button>
        </div>

        <div style={{ padding: "44px 24px 24px" }}>
          <div style={{ fontSize: 19, fontWeight: 700, color: "#2d3a10", marginBottom: 6, lineHeight: 1.4 }}>
            {book.title}
          </div>

          {(book.authors?.length > 0 || book.author) && (
            <div style={{ fontSize: 14, color: "#556B2F", marginBottom: 12 }}>
              ✍️ {book.authors?.map(a => a.name).join("، ") || book.author}
            </div>
          )}

          {book.categories?.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
              {book.categories.slice(0, 4).map(c => (
                <span key={c.id} style={{
                  background: "#e8f0d0", color: "#4a6010",
                  borderRadius: 20, padding: "4px 12px", fontSize: 12, fontWeight: 600,
                }}>{c.name}</span>
              ))}
            </div>
          )}

          {book.description && (
            <p style={{
              fontSize: 13, color: "#555", lineHeight: 1.8, marginBottom: 16,
              borderTop: "1px solid #f0f0e8", paddingTop: 14,
            }}>
              {book.description}
            </p>
          )}

          {book.rating > 0 && (
            <div style={{ fontSize: 14, color: "#e8a020", marginBottom: 16 }}>
              {"★".repeat(Math.round(book.rating))}
              {"☆".repeat(5 - Math.round(book.rating))}
              <span style={{ fontSize: 12, color: "#a09070", marginRight: 6 }}>
                {book.rating.toFixed(1)} ({book.ratingCount ?? 0} تقييم)
              </span>
            </div>
          )}

          {book.isbn && (
            <div style={{ fontSize: 12, color: "#a09070", marginBottom: 16 }}>
              ISBN: {book.isbn}
            </div>
          )}

          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <button
              onClick={() => { onRemove(book.id); handleClose(); }}
              style={{
                flex: 1, padding: "11px", borderRadius: 10,
                border: "1.5px solid #e05050", background: "none",
                color: "#e05050", fontFamily: "'Tajawal',sans-serif",
                fontSize: 14, fontWeight: 600, cursor: "pointer",
                transition: "background 0.15s",
              }}
              onMouseEnter={e => e.currentTarget.style.background = "#fff0f0"}
              onMouseLeave={e => e.currentTarget.style.background = "none"}
            >
              ❤️ إزالة من المفضلة
            </button>
            <button
              onClick={handleClose}
              style={{
                flex: 1, padding: "11px", borderRadius: 10,
                background: "#556B2F", border: "none", color: "white",
                fontFamily: "'Tajawal',sans-serif",
                fontSize: 14, fontWeight: 600, cursor: "pointer",
                transition: "background 0.15s",
              }}
              onMouseEnter={e => e.currentTarget.style.background = "#4a5e28"}
              onMouseLeave={e => e.currentTarget.style.background = "#556B2F"}
            >
              إغلاق
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Favorites() {
  const { books, favorites, toggleFavorite, loadingBooks, loadingFavorites } = useBooks(); // ✅ إضافة loading states
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [selectedBook, setSelectedBook] = useState(null);

  if (!isLoggedIn()) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div style={{ fontSize: 48, marginBottom: 16 }}>🔒</div>
          <p>يجب تسجيل الدخول لعرض المفضلة</p>
          <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => navigate("/login")}>
            تسجيل الدخول
          </button>
        </div>
      </div>
    );
  }

  // ✅ انتظر حتى يكتمل تحميل الكتب والمفضلة معاً قبل العرض
  if (loadingBooks || loadingFavorites) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div style={{ fontSize: 36, marginBottom: 12 }}>⏳</div>
          <p style={{ color: "#7a8a50", fontFamily: "'Tajawal', sans-serif" }}>
            جاري تحميل المفضلة...
          </p>
        </div>
      </div>
    );
  }

  const favBooks = books.filter(b => favorites.includes(b.id)); // ✅ الآن البيانات مكتملة

  return (
    <div className="page-container">
      <h1 className="page-title">المفضلة ({favBooks.length})</h1>

      {selectedBook && (
        <BookDetailModal
          book={selectedBook}
          onClose={() => setSelectedBook(null)}
          onRemove={toggleFavorite}
        />
      )}

      {favBooks.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: 48, marginBottom: 16 }}>🤍</div>
          <p>لا توجد كتب في المفضلة بعد</p>
          <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => navigate("/books")}>
            تصفح الكتب
          </button>
        </div>
      ) : (
        <div className="books-grid">
          {favBooks.map(book => (
            <div
              key={book.id}
              className="book-card"
              style={{ cursor: "pointer" }}
              onClick={() => setSelectedBook(book)}
            >
              <div className="book-cover-wrap">
                <img
                  src={getBookCover(book.cover) || bigbook}
                  alt={book.title}
                  onError={e => { e.target.src = bigbook; }}
                />
              </div>
              <div className="book-info">
                <div className="book-title">{book.title}</div>
                <div className="book-author">{book.authors?.[0]?.name || book.author || ""}</div>
              </div>
              <button
                style={{
                  margin: "0 12px 12px", background: "none",
                  border: "1.5px solid #e05050", borderRadius: 8,
                  padding: "6px", cursor: "pointer", fontSize: 12,
                  color: "#e05050", fontFamily: "'Tajawal',sans-serif",
                }}
                onClick={e => { e.stopPropagation(); toggleFavorite(book.id); }}
              >
                ❤️ إزالة من المفضلة
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
