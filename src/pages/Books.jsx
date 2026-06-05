import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useBooks } from "../context/BooksContext";
import { useAuth } from "../context/AuthContext";
import { categoriesAPI, authorsAPI } from "../api";

const BASE_URL = "http://localhost:8000";

const FALLBACK_COVER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='170' viewBox='0 0 120 170'%3E%3Crect width='120' height='170' fill='%23e8eedc' rx='6'/%3E%3Crect x='12' y='14' width='96' height='4' rx='2' fill='%23b0c070'/%3E%3Crect x='12' y='24' width='70' height='3' rx='2' fill='%23c8d8a0'/%3E%3Crect x='20' y='50' width='80' height='80' rx='4' fill='%23d0dca8'/%3E%3Ctext x='60' y='97' font-size='36' text-anchor='middle' fill='%23ffffff'%3E📖%3C/text%3E%3Crect x='12' y='144' width='60' height='3' rx='2' fill='%23c8d8a0'/%3E%3Crect x='12' y='154' width='40' height='3' rx='2' fill='%23d8e4b0'/%3E%3C/svg%3E";

function getBookCover(cover) {
  if (!cover) return FALLBACK_COVER;
  if (cover.startsWith("http")) return cover;
  if (cover.startsWith("/storage/")) return `${BASE_URL}${cover}`;
  if (cover.startsWith("storage/"))  return `${BASE_URL}/${cover}`;
  return `${BASE_URL}/storage/${cover}`;
}

function StarRating({ rating, onRate, userRating, readOnly = false }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="stars-row">
      {[1, 2, 3, 4, 5].map(s => (
        <span
          key={s}
          className="star"
          style={{ color: s <= (hover || userRating || rating) ? "#D6B85A" : "#ddd", fontSize: readOnly ? 14 : 22, cursor: readOnly ? "default" : "pointer" }}
          onMouseEnter={() => !readOnly && setHover(s)}
          onMouseLeave={() => !readOnly && setHover(0)}
          onClick={() => !readOnly && onRate && onRate(s)}
        >★</span>
      ))}
      <span style={{ fontSize: 12, color: "#a09070", marginRight: 4 }}>({rating?.toFixed(1)})</span>
    </div>
  );
}

// ✅ CommentSection مُصلَحة بالكامل
function CommentSection({ bookId }) {
  const { comments, addComment, addReply, deleteComment, deleteReply, toggleLike } = useBooks();
  const { currentUser, isLoggedIn, isAdmin } = useAuth();
  const [text, setText] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [sending, setSending] = useState(false);

  const bookComments = comments[bookId] || [];

  // ✅ العدد يشمل الردود أيضاً
  const totalCount = bookComments.reduce(
    (sum, c) => sum + 1 + (c.replies?.length || 0),
    0
  );

  const showError = (msg) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(""), 3000);
  };

  const handleSubmit = async () => {
    if (!text.trim()) return;
    if (!isLoggedIn()) { showError("سجّل الدخول أولاً"); return; }
    setSending(true);
    const result = await addComment(bookId, currentUser.id, currentUser.name, text.trim());
    setSending(false);
    if (result?.success) {
      setText("");
    } else {
      showError(result?.message || "فشل إرسال التعليق");
    }
  };

  const handleReply = async (commentId) => {
    if (!replyText.trim()) return;
    if (!isLoggedIn()) { showError("سجّل الدخول أولاً"); return; }
    setSending(true);
    const result = await addReply(bookId, commentId, currentUser.id, currentUser.name, replyText.trim());
    setSending(false);
    if (result?.success) {
      setReplyText("");
      setReplyingTo(null);
    } else {
      showError(result?.message || "فشل إرسال الرد");
    }
  };

  // ✅ حذف التعليق مع تأكيد
  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("هل تريد حذف هذا التعليق؟")) return;
    const result = await deleteComment(bookId, commentId);
    if (!result?.success) showError("فشل حذف التعليق");
  };

  // ✅ حذف الرد مع تأكيد
  const handleDeleteReply = async (commentId, replyId) => {
    if (!window.confirm("هل تريد حذف هذا الرد؟")) return;
    const result = await deleteReply(bookId, commentId, replyId);
    if (!result?.success) showError("فشل حذف الرد");
  };

  const canDelete = (ownerId) =>
    isLoggedIn() && (isAdmin() || currentUser?.id === ownerId);

  return (
    <div className="comments-section">
      <h3 style={{ fontSize: 16, fontWeight: 700, color: "#2d3a10", marginBottom: 14 }}>
        {/* ✅ العدد الإجمالي يشمل الردود */}
        التعليقات ({totalCount})
      </h3>

      {/* رسالة الخطأ */}
      {errorMsg && (
        <div style={{
          background: "#fff0f0", border: "1px solid #e05050",
          borderRadius: 8, padding: "8px 12px", marginBottom: 12,
          fontSize: 13, color: "#c03030",
        }}>
          {errorMsg}
        </div>
      )}

      {bookComments.length === 0 && (
        <p style={{ color: "#a09070", fontSize: 13, textAlign: "center", padding: "20px 0" }}>
          لا توجد تعليقات بعد. كن أول من يعلّق!
        </p>
      )}

      {bookComments.map(comment => (
        <div key={comment.id} className="comment-item">
          <div className="comment-header">
            <span className="comment-user">{comment.userName}</span>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span className="comment-date">{comment.date}</span>
              {/* ✅ زر حذف التعليق للمالك أو الأدمن */}
              {canDelete(comment.userId) && (
                <button
                  onClick={() => handleDeleteComment(comment.id)}
                  style={{
                    background: "none", border: "none", cursor: "pointer",
                    color: "#e05050", fontSize: 13, padding: "0 2px",
                  }}
                  title="حذف التعليق"
                >🗑️</button>
              )}
            </div>
          </div>

          <div className="comment-text">{comment.text}</div>

          <div className="comment-actions">
            {/* ✅ زر الإعجاب يعمل ويوجّه غير المسجّلين برسالة */}
            <button
              className={`like-btn${isLoggedIn() && comment.likedBy.includes(currentUser?.id) ? " liked" : ""}`}
              onClick={() => {
                if (!isLoggedIn()) { showError("سجّل الدخول لتتفاعل"); return; }
                toggleLike(bookId, comment.id, currentUser.id);
              }}
            >
              {isLoggedIn() && comment.likedBy.includes(currentUser?.id) ? "❤️" : "🤍"} {comment.likes}
            </button>

            {isLoggedIn() && (
              <button
                className="reply-btn"
                onClick={() => {
                  setReplyingTo(replyingTo === comment.id ? null : comment.id);
                  setReplyText("");
                }}
              >
                💬 رد
              </button>
            )}
          </div>

          {/* الردود */}
          {comment.replies?.map(reply => (
            <div key={reply.id} className="reply-item">
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontWeight: 700, fontSize: 12, color: "#4a6010" }}>
                  ↩ {reply.userName}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {/* ✅ تاريخ الرد */}
                  <span style={{ fontSize: 11, color: "#a09070" }}>{reply.date}</span>
                  {/* ✅ زر إعجاب الرد */}
                  <button
                    className={`like-btn${isLoggedIn() && reply.likedBy.includes(currentUser?.id) ? " liked" : ""}`}
                    style={{ fontSize: 11 }}
                    onClick={() => {
                      if (!isLoggedIn()) { showError("سجّل الدخول لتتفاعل"); return; }
                      toggleLike(bookId, comment.id, currentUser.id, reply.id);
                    }}
                  >
                    {isLoggedIn() && reply.likedBy.includes(currentUser?.id) ? "❤️" : "🤍"} {reply.likes}
                  </button>
                  {/* ✅ حذف الرد */}
                  {canDelete(reply.userId) && (
                    <button
                      onClick={() => handleDeleteReply(comment.id, reply.id)}
                      style={{
                        background: "none", border: "none", cursor: "pointer",
                        color: "#e05050", fontSize: 11, padding: "0 2px",
                      }}
                      title="حذف الرد"
                    >🗑️</button>
                  )}
                </div>
              </div>
              <div style={{ fontSize: 12, color: "#555" }}>{reply.text}</div>
            </div>
          ))}

          {/* نموذج الرد */}
          {replyingTo === comment.id && (
            <div className="add-comment-form" style={{ marginTop: 10 }}>
              <input
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
                placeholder="اكتب ردك..."
                onKeyDown={e => e.key === "Enter" && !sending && handleReply(comment.id)}
                autoFocus
              />
              <button onClick={() => handleReply(comment.id)} disabled={sending}>
                {sending ? "..." : "إرسال"}
              </button>
              <button
                onClick={() => { setReplyingTo(null); setReplyText(""); }}
                style={{ background: "none", border: "1px solid #ccc", color: "#777", marginRight: 4 }}
              >
                إلغاء
              </button>
            </div>
          )}
        </div>
      ))}

      {/* نموذج التعليق الجديد */}
      {isLoggedIn() ? (
        <div className="add-comment-form">
          <input
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="أضف تعليقاً..."
            onKeyDown={e => e.key === "Enter" && !sending && handleSubmit()}
          />
          <button onClick={handleSubmit} disabled={sending || !text.trim()}>
            {sending ? "..." : "تعليق"}
          </button>
        </div>
      ) : (
        <p style={{ fontSize: 12, color: "#a09070", textAlign: "center", marginTop: 12 }}>
          سجّل الدخول لإضافة تعليق
        </p>
      )}
    </div>
  );
}

function BookModal({ book, onClose }) {
  const { rateBook, userRatings, toggleFavorite, isFavorite } = useBooks();
  const { currentUser, isLoggedIn } = useAuth();
  const userRating = isLoggedIn() ? userRatings[`${currentUser?.id}_${book.id}`] : null;
  const [showComments, setShowComments] = useState(false);

  const authorNames    = book.authors?.map(a => a.name).join("، ")    || "";
  const categoryNames  = book.categories?.map(c => c.name).join("، ") || "";
  const publisherNames = book.publishers?.map(p => p.arabic_name).join("، ") || "";

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: "#2d3a10" }}>{book.title}</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: "#7a8a50" }}>✕</button>
        </div>
        <div className="modal-book-detail">
          <img
            src={getBookCover(book.cover)}
            alt={book.title}
            className="modal-book-cover"
            onError={e => { e.target.src = FALLBACK_COVER; }}
          />
          <div className="modal-book-info">
            {categoryNames && (
              <div style={{ marginBottom: 8 }}>
                <span className="tag">{categoryNames}</span>
              </div>
            )}
            {authorNames && (
              <div style={{ fontSize: 14, color: "#7a8a50", marginBottom: 4 }}>
                المؤلف: <strong style={{ color: "#2d3a10" }}>{authorNames}</strong>
              </div>
            )}
            {publisherNames && (
              <div style={{ fontSize: 14, color: "#7a8a50", marginBottom: 4 }}>
                دار النشر: <strong style={{ color: "#2d3a10" }}>{publisherNames}</strong>
              </div>
            )}
            {book.publication_year && (
              <div style={{ fontSize: 14, color: "#7a8a50", marginBottom: 4 }}>
                سنة النشر: <strong style={{ color: "#2d3a10" }}>{book.publication_year}</strong>
              </div>
            )}
            {book.language && (
              <div style={{ fontSize: 14, color: "#7a8a50", marginBottom: 4 }}>
                اللغة: <strong style={{ color: "#2d3a10" }}>{book.language === "Arabic" || book.language === "ar" ? "العربية" : book.language}</strong>
              </div>
            )}
            <StarRating rating={book.rating} readOnly />
            <p style={{ fontSize: 13, color: "#555", lineHeight: 1.7, margin: "12px 0" }}>{book.description}</p>
            {isLoggedIn() && (
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#4a6010", marginBottom: 6 }}>
                  {userRating ? `تقييمك: ${userRating} نجوم` : "قيّم هذا الكتاب:"}
                </div>
                {/* ✅ التقييم يُحدَّث فوراً */}
                <StarRating rating={book.rating} userRating={userRating} onRate={r => rateBook(book.id, currentUser.id, r)} />
              </div>
            )}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className="btn-primary" onClick={() => setShowComments(!showComments)}>
                💬 التعليقات
              </button>
              {isLoggedIn() && (
                <button
                  className="btn-secondary"
                  onClick={() => toggleFavorite(book.id)}
                  style={{ color: isFavorite(book.id) ? "#e05050" : "#4a6010" }}
                >
                  {isFavorite(book.id) ? "❤️ في المفضلة" : "🤍 المفضلة"}
                </button>
              )}
            </div>
          </div>
        </div>
        {showComments && <CommentSection bookId={book.id} />}
      </div>
    </div>
  );
}

function AddBookModal({ onClose }) {
  const { addBook } = useBooks();
  const { currentUser, isAdmin } = useAuth();
  const [form, setForm] = useState({
    title: "",
    authors: [{ id: null, name: "" }],
    categories: [{ id: null, name: "" }],
    description: "",
    publication_year: new Date().getFullYear(),
    language: "Arabic",
    publishers: currentUser?.publisher_id ? [currentUser.publisher_id] : [],
    publisherId: currentUser?.publisher_id || "",
  });
  const [msg, setMsg] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [categorySearch, setCategorySearch] = useState("");
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [allCategories, setAllCategories] = useState([]);
  const [authorSearch, setAuthorSearch] = useState("");
  const [showAuthorDropdown, setShowAuthorDropdown] = useState(false);
  const [allAuthors, setAllAuthors] = useState([]);

  useEffect(() => {
    categoriesAPI.getAll()
      .then(data => {
        const raw = data?.data ?? data ?? [];
        setAllCategories(Array.isArray(raw) ? raw.map(c => ({ id: c.id, name: c.name })) : []);
      })
      .catch(() => setAllCategories([]));
    authorsAPI.getAll()
      .then(data => {
        const raw = data?.data ?? data ?? [];
        setAllAuthors(Array.isArray(raw) ? raw.map(a => ({ id: a.id, name: a.name })) : []);
      })
      .catch(() => setAllAuthors([]));
  }, []);

  const filteredCategories = allCategories.filter(c => c.name.includes(categorySearch));
  const filteredAuthors = allAuthors.filter(a => a.name.includes(authorSearch));

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = ev => setImagePreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!form.title.trim()) { setMsg("يرجى إدخال عنوان الكتاب"); return; }
    if (!form.categories[0]?.id) { setMsg("يرجى اختيار تصنيف"); return; }
    if (!form.authors[0]?.id) { setMsg("يرجى اختيار مؤلف من القائمة"); return; }

    setMsg("جاري الحفظ...");

    const bookData = {
      title:            form.title,
      description:      form.description,
      publication_year: form.publication_year,
      language:         form.language,
      authors:          [form.authors[0].id],
      categories:       form.categories.filter(c => c.id).map(c => c.id),
      publishers:       currentUser?.publisher_id ? [currentUser.publisher_id] : [],
    };
    if (imageFile) bookData._imageFile = imageFile;

    const result = await addBook(bookData, isAdmin());
    if (result && result.success) {
      if (result.pending) setMsg("✅ تم إرسال طلب إضافة الكتاب للمراجعة");
      else { setMsg("✅ تم إضافة الكتاب بنجاح"); setTimeout(onClose, 1500); }
    } else if (result && result.message) {
      setMsg(`❌ ${result.message}`);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: "#2d3a10" }}>إضافة كتاب جديد</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer" }}>✕</button>
        </div>

        {!isAdmin() && (
          <div style={{ background: "#fff8e8", border: "1px solid #D6B85A", borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: "#7a5a00" }}>
            ملاحظة: سيتم إرسال طلبك للمراجعة من قبل الإدارة قبل نشر الكتاب
          </div>
        )}

        <div className="form-group">
          <label>صورة غلاف الكتاب</label>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginTop: 8 }}>
            <div style={{
              width: 80, height: 110, borderRadius: 8, border: "2px dashed #c8d8a0",
              background: "#f8faf0", display: "flex", alignItems: "center",
              justifyContent: "center", overflow: "hidden", flexShrink: 0,
            }}>
              {imagePreview
                ? <img src={imagePreview} alt="preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                : <span style={{ fontSize: 28, color: "#c8d8a0" }}>📷</span>
              }
            </div>
            <div style={{ flex: 1 }}>
              <label style={{
                display: "inline-block", padding: "8px 16px", borderRadius: 8,
                background: "#556B2F", color: "white", fontSize: 13,
                cursor: "pointer", fontFamily: "'Tajawal', sans-serif", marginBottom: 6,
              }}>
                📁 اختر صورة
                <input type="file" accept="image/*" style={{ display: "none" }} onChange={handleImageChange} />
              </label>
              <div style={{ fontSize: 11, color: "#a09070" }}>PNG, JPG, WEBP</div>
              {imageFile && (
                <div style={{ fontSize: 11, color: "#556B2F", marginTop: 4 }}>✅ {imageFile.name}</div>
              )}
            </div>
          </div>
        </div>

        <div className="form-group">
          <label>عنوان الكتاب *</label>
          <input className="form-input" value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
            placeholder="أدخل عنوان الكتاب" />
        </div>

        <div className="form-group" style={{ position: "relative" }}>
          <label>اسم المؤلف *</label>
          {form.authors[0]?.id ? (
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
              <span style={{
                background: "#556B2F", color: "white", borderRadius: 20,
                padding: "5px 14px", fontSize: 13, fontWeight: 600,
              }}>{form.authors[0].name}</span>
              <button onClick={() => setForm({ ...form, authors: [{ id: null, name: "" }] })}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#e05050", fontSize: 16 }}>✕</button>
            </div>
          ) : (
            <>
              <input className="form-input"
                value={authorSearch}
                onChange={e => { setAuthorSearch(e.target.value); setShowAuthorDropdown(true); }}
                onFocus={() => setShowAuthorDropdown(true)}
                placeholder="🔍 ابحث عن مؤلف..."
                autoComplete="off"
              />
              {showAuthorDropdown && (
                <div style={{
                  position: "absolute", top: "100%", right: 0, left: 0,
                  background: "white", border: "1.5px solid #d0c8a8",
                  borderRadius: 10, boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
                  zIndex: 100, maxHeight: 200, overflowY: "auto",
                }}>
                  {filteredAuthors.length === 0 ? (
                    <div style={{ padding: "12px 16px", color: "#a09070", fontSize: 13 }}>لا توجد نتائج</div>
                  ) : filteredAuthors.map(a => (
                    <div key={a.id}
                      onClick={() => {
                        setForm({ ...form, authors: [{ id: a.id, name: a.name }] });
                        setAuthorSearch("");
                        setShowAuthorDropdown(false);
                      }}
                      style={{
                        padding: "10px 16px", cursor: "pointer", fontSize: 13,
                        borderBottom: "1px solid #f0ede0", fontFamily: "'Tajawal', sans-serif",
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = "#f0f4e8"}
                      onMouseLeave={e => e.currentTarget.style.background = "white"}
                    >{a.name}</div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <div className="form-group" style={{ position: "relative" }}>
          <label>التصنيف *</label>
          {form.categories[0]?.name ? (
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
              <span style={{
                background: "#556B2F", color: "white", borderRadius: 20,
                padding: "5px 14px", fontSize: 13, fontWeight: 600,
              }}>{form.categories[0].name}</span>
              <button onClick={() => setForm({ ...form, categories: [{ id: null, name: "" }] })}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#e05050", fontSize: 16 }}>✕</button>
            </div>
          ) : (
            <>
              <input className="form-input"
                value={categorySearch}
                onChange={e => { setCategorySearch(e.target.value); setShowCategoryDropdown(true); }}
                onFocus={() => setShowCategoryDropdown(true)}
                placeholder="🔍 ابحث عن تصنيف..."
                autoComplete="off"
              />
              {showCategoryDropdown && (
                <div style={{
                  position: "absolute", top: "100%", right: 0, left: 0,
                  background: "white", border: "1.5px solid #d0c8a8",
                  borderRadius: 10, boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
                  zIndex: 100, maxHeight: 220, overflowY: "auto",
                }}>
                  {filteredCategories.length === 0 ? (
                    <div style={{ padding: "12px 16px", color: "#a09070", fontSize: 13 }}>لا توجد نتائج</div>
                  ) : filteredCategories.map(c => (
                    <div key={c.id}
                      onClick={() => {
                        setForm({ ...form, categories: [{ id: c.id, name: c.name }] });
                        setCategorySearch("");
                        setShowCategoryDropdown(false);
                      }}
                      style={{
                        padding: "10px 16px", cursor: "pointer", fontSize: 13,
                        borderBottom: "1px solid #f0ede0", fontFamily: "'Tajawal', sans-serif",
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = "#f0f4e8"}
                      onMouseLeave={e => e.currentTarget.style.background = "white"}
                    >{c.name}</div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div className="form-group">
            <label>سنة النشر</label>
            <input className="form-input" type="number" value={form.publication_year}
              onChange={e => setForm({ ...form, publication_year: parseInt(e.target.value) })}
              placeholder="سنة النشر" />
          </div>
          <div className="form-group">
            <label>اللغة</label>
            <select className="form-input" value={form.language}
              onChange={e => setForm({ ...form, language: e.target.value })}
              style={{ fontFamily: "'Tajawal', sans-serif" }}>
              <option value="Arabic">العربية</option>
              <option value="English">الإنجليزية</option>
              <option value="French">الفرنسية</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>الوصف</label>
          <textarea className="form-input" rows={3} value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            placeholder="وصف مختصر للكتاب" />
        </div>

        {msg && (
          <div style={{ textAlign: "center", marginBottom: 12, fontSize: 14, color: msg.includes("✅") ? "#4a6010" : "#e05050" }}>
            {msg}
          </div>
        )}
        <button className="btn-primary" style={{ width: "100%" }} onClick={handleSubmit}>
          {isAdmin() ? "إضافة الكتاب" : "إرسال طلب الإضافة"}
        </button>
      </div>
    </div>
  );
}


export default function Books() {
  const { books, deleteBook, loadingBooks } = useBooks();
  const { currentUser, isLoggedIn, canAddBook, isAdmin } = useAuth();

  const [titleSearch, setTitleSearch]             = useState("");
  const [authorSearch, setAuthorSearch]           = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [categorySearch, setCategorySearch]       = useState("");
  const [showCatDropdown, setShowCatDropdown]     = useState(false);
  const catDropdownRef = useRef(null);

  const [selectedBook, setSelectedBook] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteMsg, setDeleteMsg]       = useState("");
  const location = useLocation();

  useEffect(() => {
    const handler = (e) => {
      if (catDropdownRef.current && !catDropdownRef.current.contains(e.target))
        setShowCatDropdown(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const [allCategories, setAllCategories] = useState([]);
  useEffect(() => {
    categoriesAPI.getAll()
      .then(data => {
        const raw = data?.data ?? data ?? [];
        setAllCategories(Array.isArray(raw) ? raw.map(c => c.name) : []);
      })
      .catch(() => setAllCategories([]));
  }, []);

  const filteredCatOptions = allCategories.filter(c =>
    c.toLowerCase().includes(categorySearch.toLowerCase())
  );

// ── التصنيف التفاعلي ──
  const displayBooks = [...books].sort((a, b) => {
    if (sortBy === "most_rated")     return (b.ratingCount ?? 0) - (a.ratingCount ?? 0);
    if (sortBy === "highest_rated")  return (b.rating ?? 0) - (a.rating ?? 0);
    if (sortBy === "newest")         return (b.publication_year ?? 0) - (a.publication_year ?? 0);
    return 0;
  });

  const filtered = displayBooks.filter(b => {
    const authorNames  = b.authors?.map(a => a.name).join(" ") || "";
    const bCategories  = b.categories?.map(c => c.name) || [];
    const matchTitle   = !titleSearch  || b.title.includes(titleSearch);
    const matchAuthor  = !authorSearch || authorNames.includes(authorSearch);
    const matchCat     = selectedCategories.length === 0 || selectedCategories.some(sc => bCategories.includes(sc));
    return matchTitle && matchAuthor && matchCat;
  });

  useEffect(() => {
    if (location.state?.openBook) {
      const book = books.find(b => b.id === location.state.openBook);
      if (book) setSelectedBook(book);
    }
    if (location.state?.searchQuery) setTitleSearch(location.state.searchQuery);
  }, []);

  const handleDelete = (bookId, e) => {
    e.stopPropagation();
    const result = deleteBook(bookId, isAdmin(), currentUser?.publisher_id);
    if (result && result.success) {
      if (result.pending) setDeleteMsg("تم إرسال طلب حذف الكتاب للمراجعة");
      else setDeleteMsg("تم حذف الكتاب بنجاح");
      setTimeout(() => setDeleteMsg(""), 3000);
    }
  };

  const toggleCategory = (cat) => {
    setSelectedCategories(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const clearAllFilters = () => {
    setTitleSearch("");
    setAuthorSearch("");
    setSelectedCategories([]);
    setCategorySearch("");
  };

  const hasActiveFilters = titleSearch || authorSearch || selectedCategories.length > 0;

  if (loadingBooks) {
    return (
      <div className="page-container">
        <div style={{ textAlign: "center", padding: "60px 0", color: "#7a8a50", fontSize: 16 }}>
          جارٍ تحميل الكتب...
        </div>
      </div>
    );
  }

    return (
    <div className="page-container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 24 }}>
        <h1 className="page-title" style={{ margin: 0 }}>الكتب</h1>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 8 }}>
          <span style={{ fontSize: 13, color: "#7a8a50", fontWeight: 600 }}>ترتيب حسب:</span>
          {[
            { id: "default",       label: "الافتراضي" },
            { id: "most_rated",    label: "🔥 الأكثر تقييماً" },
            { id: "highest_rated", label: "⭐ الأعلى تقييماً" },
            { id: "newest",        label: "🆕 الأحدث" },
          ].map(opt => (
            <button
              key={opt.id}
              onClick={() => setSortBy(opt.id)}
              style={{
                padding: "6px 14px", borderRadius: 8, border: "none", cursor: "pointer",
                fontFamily: "'Tajawal', sans-serif", fontSize: 13, fontWeight: 600,
                background: sortBy === opt.id ? "#556B2F" : "#e8f0d0",
                color:      sortBy === opt.id ? "white"   : "#4a6010",
                transition: "all 0.2s",
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {isLoggedIn() && canAddBook() && false && (
          <button className="btn-primary" onClick={() => setShowAddModal(true)}>
            + إضافة كتاب
          </button>
        )}
      </div>

      {deleteMsg && (
        <div style={{ background: "#e8f4e8", border: "1px solid #4a6010", borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: "#2d5a10" }}>
          {deleteMsg}
        </div>
      )}

      <div style={{
        background: "rgba(255,255,255,0.85)", borderRadius: 14, padding: "16px 20px",
        marginBottom: 24, boxShadow: "0 2px 12px rgba(85,107,47,0.08)",
        border: "1.5px solid #e8eedc",
      }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>

          <div style={{ flex: "1 1 200px", minWidth: 160 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#4a6010", marginBottom: 5 }}>📚 عنوان الكتاب</div>
            <input className="form-input" value={titleSearch}
              onChange={e => setTitleSearch(e.target.value)}
              placeholder="ابحث بالعنوان..." style={{ margin: 0 }} />
          </div>

          <div style={{ flex: "1 1 200px", minWidth: 160 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#4a6010", marginBottom: 5 }}>✍️ اسم المؤلف</div>
            <input className="form-input" value={authorSearch}
              onChange={e => setAuthorSearch(e.target.value)}
              placeholder="ابحث باسم المؤلف..." style={{ margin: 0 }} />
          </div>

          <div style={{ flex: "1 1 220px", minWidth: 180, position: "relative" }} ref={catDropdownRef}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#4a6010", marginBottom: 5 }}>🏷️ التصنيفات</div>
            <div onClick={() => setShowCatDropdown(v => !v)} style={{
              padding: "8px 12px", borderRadius: 10, border: "1.5px solid #d0c8a8",
              background: "white", cursor: "pointer", fontSize: 13,
              display: "flex", alignItems: "center", justifyContent: "space-between",
              fontFamily: "'Tajawal', sans-serif", minHeight: 38,
            }}>
              <span style={{ color: selectedCategories.length ? "#2d3a10" : "#a09070" }}>
                {selectedCategories.length === 0 ? "اختر تصنيفاً أو أكثر..." : `${selectedCategories.length} تصنيف محدد`}
              </span>
              <span style={{ color: "#7a8a50", fontSize: 11 }}>{showCatDropdown ? "▲" : "▼"}</span>
            </div>

            {showCatDropdown && (
              <div style={{
                position: "absolute", top: "calc(100% + 4px)", right: 0, left: 0,
                background: "white", border: "1.5px solid #d0c8a8",
                borderRadius: 12, boxShadow: "0 6px 24px rgba(0,0,0,0.12)",
                zIndex: 200, maxHeight: 280, overflow: "hidden", display: "flex", flexDirection: "column",
              }}>
                <div style={{ padding: "10px 12px 8px", borderBottom: "1px solid #f0ede0" }}>
                  <input value={categorySearch} onChange={e => setCategorySearch(e.target.value)}
                    placeholder="🔍 ابحث في التصنيفات..."
                    style={{ width: "100%", padding: "6px 10px", borderRadius: 8, border: "1px solid #d0c8a8", fontSize: 12, fontFamily: "'Tajawal', sans-serif", outline: "none", boxSizing: "border-box" }}
                    onClick={e => e.stopPropagation()} />
                </div>
                <div style={{ overflowY: "auto", maxHeight: 210 }}>
                  {filteredCatOptions.length === 0 ? (
                    <div style={{ padding: "12px 16px", color: "#a09070", fontSize: 13 }}>لا توجد نتائج</div>
                  ) : filteredCatOptions.map(cat => (
                    <div key={cat} onClick={() => toggleCategory(cat)} style={{
                      padding: "9px 14px", cursor: "pointer", fontSize: 13,
                      borderBottom: "1px solid #f8f5ed", fontFamily: "'Tajawal', sans-serif",
                      display: "flex", alignItems: "center", gap: 10,
                      background: selectedCategories.includes(cat) ? "#f0f6e4" : "white",
                    }}
                      onMouseEnter={e => { if (!selectedCategories.includes(cat)) e.currentTarget.style.background = "#f8faf0"; }}
                      onMouseLeave={e => { if (!selectedCategories.includes(cat)) e.currentTarget.style.background = "white"; }}
                    >
                      <span style={{
                        width: 18, height: 18, borderRadius: 4, border: "2px solid",
                        borderColor: selectedCategories.includes(cat) ? "#556B2F" : "#c8d0a8",
                        background: selectedCategories.includes(cat) ? "#556B2F" : "transparent",
                        display: "inline-flex", alignItems: "center", justifyContent: "center",
                        fontSize: 11, color: "white", flexShrink: 0,
                      }}>
                        {selectedCategories.includes(cat) ? "✓" : ""}
                      </span>
                      <span>{"📚"}</span>
                      <span>{cat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {hasActiveFilters && (
            <button onClick={clearAllFilters} style={{
              padding: "8px 16px", borderRadius: 10, border: "1.5px solid #e05050",
              background: "white", color: "#e05050", fontSize: 13,
              cursor: "pointer", fontFamily: "'Tajawal', sans-serif",
              fontWeight: 600, alignSelf: "flex-end", marginBottom: 1,
            }}>
              ✕ مسح الفلاتر
            </button>
          )}
        </div>

        {selectedCategories.length > 0 && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
            {selectedCategories.map(cat => (
              <span key={cat} style={{
                background: "#556B2F", color: "white", borderRadius: 20,
                padding: "4px 12px", fontSize: 12, fontWeight: 600,
                display: "flex", alignItems: "center", gap: 6,
                fontFamily: "'Tajawal', sans-serif",
              }}>
                {"📚"} {cat}
                <span onClick={() => toggleCategory(cat)} style={{ cursor: "pointer", opacity: 0.8, fontSize: 14, lineHeight: 1 }}>×</span>
              </span>
            ))}
          </div>
        )}
      </div>

      <div style={{ fontSize: 13, color: "#7a8a50", marginBottom: 16 }}>
        {filtered.length} كتاب{hasActiveFilters ? " (مُفلتر)" : ""}
      </div>

      <div className="books-grid">
        {filtered.map(book => {
          const displayAuthor   = book.authors?.[0]?.name || "";
          const displayCategory = book.categories?.[0]?.name || "";
          return (
            <div key={book.id} className="book-card" onClick={() => setSelectedBook(book)} style={{ position: "relative" }}>
              <div className="book-cover-wrap">
                <img
                  src={getBookCover(book.cover)}
                  alt={book.title}
                  onError={e => { e.target.src = FALLBACK_COVER; }}
                />
              </div>
              <div className="book-info">
                <div className="book-title">{book.title}</div>
                {displayAuthor && <div className="book-author">{displayAuthor}</div>}
                {displayCategory && (
                  <div style={{ fontSize: 11, color: "#7a8a50", marginTop: 3, display: "flex", alignItems: "center", gap: 3 }}>
                    <span>{"📚"}</span>
                    <span>{displayCategory}</span>
                  </div>
                )}
                <div className="stars-row" style={{ marginTop: 4 }}>
                  {[1,2,3,4,5].map(s => <span key={s} style={{ color: s <= Math.round(book.rating) ? "#D6B85A" : "#ddd", fontSize: 12 }}>★</span>)}
                  <span style={{ fontSize: 11, color: "#a09070", marginRight: 2 }}>({book.ratingCount})</span>
                </div>
              </div>
              {isLoggedIn() && isAdmin() && (
                <button
                  className="btn-danger"
                  style={{ margin: "0 12px 12px", fontSize: 12, padding: "5px 10px" }}
                  onClick={e => handleDelete(book.id, e)}
                >
                  🗑️ حذف
                </button>
              )}
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">
          {hasActiveFilters ? "لا توجد كتب تطابق الفلاتر المحددة" : "لا توجد كتب"}
        </div>
      )}

      {selectedBook && <BookModal book={selectedBook} onClose={() => setSelectedBook(null)} />}
      {showAddModal && <AddBookModal onClose={() => setShowAddModal(false)} />}
    </div>
  );
}