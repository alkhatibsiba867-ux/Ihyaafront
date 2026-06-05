import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { eventsAPI, eventBookingsAPI, eventRatingsAPI, eventCommentsAPI } from "../api";

function StarRating({ rating, onRate, userRating, readOnly = false }) {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
      {[1, 2, 3, 4, 5].map(s => (
        <span
          key={s}
          style={{
            color: s <= (hover || userRating || Math.round(rating)) ? "#D6B85A" : "#ddd",
            fontSize: readOnly ? 14 : 22,
            cursor: readOnly ? "default" : "pointer",
            transition: "color 0.15s",
          }}
          onMouseEnter={() => !readOnly && setHover(s)}
          onMouseLeave={() => !readOnly && setHover(0)}
          onClick={() => !readOnly && onRate && onRate(s)}
        >★</span>
      ))}
      {rating > 0 && (
        <span style={{ fontSize: 11, color: "#a09070", marginRight: 4 }}>
          ({Number(rating).toFixed(1)})
        </span>
      )}
    </div>
  );
}

function CommentItem({ c, currentUser, onDelete, onReply, depth = 0 }) {
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replyLoading, setReplyLoading] = useState(false);

  const handleReplySubmit = async () => {
    if (!replyText.trim()) return;
    setReplyLoading(true);
    await onReply(c.id, replyText.trim());
    setReplyText("");
    setShowReplyInput(false);
    setReplyLoading(false);
  };

  return (
    <div style={{ marginRight: depth > 0 ? 20 : 0 }}>
      <div style={{
        background: depth > 0 ? "#f0f7e8" : "#f8faf0",
        borderRadius: 8,
        padding: "8px 12px",
        marginBottom: 6,
        fontSize: 13,
        borderRight: depth > 0 ? "3px solid #a0c060" : "none",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <span style={{ fontWeight: 700, color: depth > 0 ? "#556B2F" : "#4a6010" }}>
            {depth > 0 && <span style={{ color: "#a0c060", marginLeft: 4 }}>↩</span>}
            {c.userName}
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 11, color: "#a09070" }}>{c.date}</span>
            {currentUser?.id === c.userId && (
              <button
                onClick={() => onDelete(c.id, c.userId)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#e05050", fontSize: 12 }}
              >🗑️</button>
            )}
          </div>
        </div>

        <div style={{ color: "#444", lineHeight: 1.5, marginBottom: 6 }}>{c.text}</div>

        {currentUser && depth === 0 && (
          <button
            onClick={() => setShowReplyInput(!showReplyInput)}
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: "#556B2F", fontSize: 12, fontWeight: 600,
              fontFamily: "'Tajawal', sans-serif", padding: 0,
            }}
          >
            {showReplyInput ? "إلغاء" : "↩ رد"}
          </button>
        )}

        {showReplyInput && (
          <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
            <input
              value={replyText}
              onChange={e => setReplyText(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleReplySubmit()}
              placeholder={`رد على ${c.userName}...`}
              style={{
                flex: 1, padding: "6px 10px", borderRadius: 8,
                border: "1.5px solid #c0d890", fontFamily: "'Tajawal', sans-serif",
                fontSize: 12, outline: "none", background: "white",
              }}
            />
            <button
              onClick={handleReplySubmit}
              disabled={replyLoading || !replyText.trim()}
              style={{
                padding: "6px 12px", borderRadius: 8, border: "none",
                background: "#556B2F", color: "white",
                fontFamily: "'Tajawal', sans-serif", fontSize: 12,
                fontWeight: 600, cursor: "pointer",
                opacity: replyLoading || !replyText.trim() ? 0.6 : 1,
              }}
            >
              إرسال
            </button>
          </div>
        )}
      </div>

      {/* الردود */}
      {c.replies?.length > 0 && (
        <div style={{ marginBottom: 6 }}>
          {c.replies.map(reply => (
            <CommentItem
              key={reply.id}
              c={reply}
              currentUser={currentUser}
              onDelete={onDelete}
              onReply={onReply}
              depth={1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function EventCommentSection({ eventId, currentUser, isLoggedIn }) {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    eventCommentsAPI.getAll()
      .then(data => {
        const raw = data?.data?.data ?? data?.data ?? data ?? [];
        const all = (Array.isArray(raw) ? raw : []).filter(
          c => c.event?.id === eventId || c.event_id === eventId
        );

        if (all.length > 0) {
          console.log("🎪 [DEBUG] first event comment:", JSON.stringify(all[0], null, 2));
        }

        const extractText = (c) =>
          c?.comment_body ?? c?.content ?? c?.body ?? c?.text ?? c?.message ?? "";

        const mapC = (c) => ({
          id:       c.id,
          userId:   c.user?.id ?? c.user_id,
          userName: c.user?.name ?? c.user?.username ?? c.username ?? "مجهول",
          text:     extractText(c),
          date:     (c.created_at ?? c.posted_at ?? "").split("T")[0],
          parentId: c.parent_id ?? null,
          replies:  [],
        });

        const roots   = all.filter(c => !c.parent_id).map(mapC);
        const replies = all.filter(c =>  c.parent_id).map(mapC);

        // ردود مضمّنة (c.replies أو c.children)
        roots.forEach(root => {
          const orig = all.find(c => c.id === root.id);
          const embedded = orig?.replies ?? orig?.children ?? [];
          root.replies = embedded.map(r => mapC(r));
        });

        // ردود منفصلة مع parent_id
        replies.forEach(reply => {
          const parent = roots.find(r => r.id === reply.parentId);
          if (parent && !parent.replies.find(x => x.id === reply.id)) {
            parent.replies.push(reply);
          }
        });

        setComments(roots);
      })
      .catch(() => {});
  }, [eventId]);

  const handleSubmit = async () => {
    if (!text.trim() || !isLoggedIn) return;
    setLoading(true);
    try {
      const data = await eventCommentsAPI.add(eventId, text.trim());
      console.log("🎪 [DEBUG] add event comment response:", JSON.stringify(data, null, 2));
      const saved = data?.data ?? data ?? {};
      const newComment = {
        id: saved?.id ?? Date.now(),
        userId: currentUser?.id,
        userName: currentUser?.name || "مجهول",
        text: saved?.comment_body ?? saved?.content ?? saved?.body ?? saved?.text ?? text.trim(),
        date: new Date().toISOString().split("T")[0],
        parentId: null,
        replies: [],
      };
      setComments(prev => [...prev, newComment]);
      setText("");
    } catch (_) {}
    setLoading(false);
  };

  const handleReply = async (parentId, replyText) => {
    try {
      const data = await eventCommentsAPI.add(eventId, replyText, parentId);
      console.log("🎪 [DEBUG] add event reply response:", JSON.stringify(data, null, 2));
      const saved = data?.data ?? data ?? {};
      const newReply = {
        id: saved?.id ?? Date.now(),
        userId: currentUser?.id,
        userName: currentUser?.name || "مجهول",
        text: saved?.comment_body ?? saved?.content ?? saved?.body ?? saved?.text ?? replyText,
        date: new Date().toISOString().split("T")[0],
        parentId,
        replies: [],
      };
      setComments(prev => prev.map(c =>
        c.id === parentId
          ? { ...c, replies: [...c.replies, newReply] }
          : c
      ));
    } catch (_) {}
  };

  const handleDelete = async (commentId, ownerId) => {
    if (currentUser?.id !== ownerId) return;
    try {
      await eventCommentsAPI.delete(commentId);
      // حذف من الرئيسية أو من الردود
      setComments(prev =>
        prev
          .filter(c => c.id !== commentId)
          .map(c => ({ ...c, replies: c.replies.filter(r => r.id !== commentId) }))
      );
    } catch (_) {}
  };

  const totalCount = comments.reduce((sum, c) => sum + 1 + (c.replies?.length ?? 0), 0);

  return (
    <div style={{ marginTop: 16, borderTop: "1px solid #e8eed8", paddingTop: 14 }}>
      <h4 style={{ fontSize: 14, fontWeight: 700, color: "#2d3a10", marginBottom: 12 }}>
        💬 التعليقات ({totalCount})
      </h4>

      {comments.length === 0 && (
        <p style={{ color: "#a09070", fontSize: 12, textAlign: "center", padding: "10px 0" }}>
          لا توجد تعليقات بعد
        </p>
      )}

      <div style={{ maxHeight: 320, overflowY: "auto", marginBottom: 12 }}>
        {comments.map(c => (
          <CommentItem
            key={c.id}
            c={c}
            currentUser={currentUser}
            onDelete={handleDelete}
            onReply={handleReply}
            depth={0}
          />
        ))}
      </div>

      {isLoggedIn ? (
        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSubmit()}
            placeholder="أضف تعليقاً على الفعالية..."
            style={{
              flex: 1, padding: "8px 12px", borderRadius: 8,
              border: "1.5px solid #d0c8a8", fontFamily: "'Tajawal', sans-serif",
              fontSize: 13, outline: "none", background: "rgba(255,255,255,0.9)",
            }}
          />
          <button
            onClick={handleSubmit}
            disabled={loading || !text.trim()}
            style={{
              padding: "8px 16px", borderRadius: 8, border: "none",
              background: "#556B2F", color: "white",
              fontFamily: "'Tajawal', sans-serif", fontSize: 13,
              fontWeight: 600, cursor: "pointer",
              opacity: loading || !text.trim() ? 0.6 : 1,
            }}
          >
            إرسال
          </button>
        </div>
      ) : (
        <p style={{ fontSize: 12, color: "#a09070", textAlign: "center" }}>
          سجّل الدخول لإضافة تعليق
        </p>
      )}
    </div>
  );
}

function EventCard({ event, isBooked, userRating, onToggleBook, onRate, typeColors, currentUser, isLoggedIn }) {
  const [showDetails, setShowDetails] = useState(false);
  const color = typeColors[event.type] || "#556B2F";
  const displayTime = event.event_time?.substring(0, 5) || "";
  const authorNames = event.authors?.map(a => a.name).join("، ") || "";
  const { remaining_seats, total_seats, is_full } = event.seats_report || {};
  const avgRating = parseFloat(event.ratings_avg || 0);

  return (
    <div className="event-card" style={{ flexDirection: "column", padding: 0, overflow: "hidden" }}>
      <div style={{ display: "flex", gap: 0 }}>
        <div style={{ width: 6, background: color, flexShrink: 0 }} />
        <div style={{ flex: 1, padding: "16px 20px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <span className="tag" style={{ background: color + "22", color, marginBottom: 8, display: "inline-block" }}>
                {event.type}
              </span>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: "#2d3a10", marginBottom: 4 }}>{event.title}</h3>
              {authorNames && <div style={{ fontSize: 13, color: "#7a8a50" }}>🎤 {authorNames}</div>}
              <div style={{ fontSize: 13, color: "#7a8a50", marginTop: 6, display: "flex", gap: 16, flexWrap: "wrap" }}>
                <span>📅 {event.event_date}</span>
                <span>🕐 {displayTime}</span>
                <span>📍 {event.hall}</span>
              </div>
              <div style={{ fontSize: 12, color: is_full ? "#e05050" : "#4a6010", marginTop: 4 }}>
                🪑 {is_full ? "المقاعد ممتلئة" : `${remaining_seats} مقعد متاح من ${total_seats}`}
              </div>
              {avgRating > 0 && (
                <div style={{ marginTop: 6 }}>
                  <StarRating rating={avgRating} readOnly />
                </div>
              )}
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {is_full && !isBooked ? (
                <div style={{
                  padding: "8px 18px", borderRadius: 8, background: "#c0392b",
                  color: "white", fontSize: 13, fontWeight: 700,
                  fontFamily: "'Tajawal', sans-serif",
                }}>
                  <span>🚫</span> ممتلئة
                </div>
              ) : (
                <button
                  onClick={() => onToggleBook(event.id)}
                  style={{
                    padding: "8px 16px", borderRadius: 8, border: "none",
                    cursor: "pointer", fontFamily: "'Tajawal', sans-serif",
                    fontSize: 13, fontWeight: 600,
                    background: isBooked ? "#e8f4e8" : "#556B2F",
                    color: isBooked ? "#2d5a10" : "white",
                    transition: "all 0.2s",
                  }}
                >
                  {isBooked ? "✅ مسجّل — إلغاء" : "تسجيل"}
                </button>
              )}
              <button
                onClick={() => setShowDetails(!showDetails)}
                style={{
                  padding: "6px 14px", borderRadius: 8,
                  border: "1.5px solid #d0c8a8",
                  background: showDetails ? "#f0f4e8" : "transparent",
                  color: "#4a6010", fontSize: 12, fontWeight: 600,
                  cursor: "pointer", fontFamily: "'Tajawal', sans-serif",
                }}
              >
                {showDetails ? "▲ إخفاء" : "▼ تفاصيل وتقييم"}
              </button>
            </div>
          </div>
        </div>
      </div>
      {showDetails && (
        <div style={{ borderTop: "1px solid #e8eed8", padding: "16px 20px 20px", background: "#fafcf5" }}>
          {event.description && (
            <p style={{ fontSize: 13, color: "#555", lineHeight: 1.7, marginBottom: 14 }}>
              {event.description}
            </p>
          )}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#2d3a10", marginBottom: 8 }}>
              ⭐ تقييم الفعالية
            </div>
            {avgRating > 0 && (
              <div style={{ fontSize: 12, color: "#7a8a50", marginBottom: 6 }}>
                متوسط التقييم: <StarRating rating={avgRating} readOnly />
              </div>
            )}
            {isLoggedIn ? (
              <div>
                <div style={{ fontSize: 12, color: "#4a6010", marginBottom: 6 }}>
                  {userRating ? `تقييمك الحالي: ${userRating} نجوم` : "قيّم هذه الفعالية:"}
                </div>
                <StarRating rating={avgRating} userRating={userRating} onRate={r => onRate(event.id, r)} />
              </div>
            ) : (
              <p style={{ fontSize: 12, color: "#a09070" }}>سجّل الدخول لتقييم الفعالية</p>
            )}
          </div>
          <EventCommentSection eventId={event.id} currentUser={currentUser} isLoggedIn={isLoggedIn} />
        </div>
      )}
    </div>
  );
}

export default function Schedule() {
  const { currentUser, isLoggedIn: authIsLoggedIn } = useAuth();
  const isLoggedIn = typeof authIsLoggedIn === "function" ? authIsLoggedIn() : !!currentUser;

  const [events, setEvents] = useState([]);
  const [myBookings, setMyBookings] = useState({});
  const [userEventRatings, setUserEventRatings] = useState({});
  const [loading, setLoading] = useState(true);
  const [bookingsLoaded, setBookingsLoaded] = useState(false);
  const [msg, setMsg] = useState("");
  const [sortBy, setSortBy] = useState("default"); // default | most_booked | highest_rated

  useEffect(() => {
    eventsAPI.getAll()
      .then(res => {
        const raw = res?.data?.data ?? res?.data ?? res ?? [];
        setEvents(Array.isArray(raw) ? raw : []);
      })
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!currentUser) {
      setMyBookings({});
      setUserEventRatings({});
      setBookingsLoaded(true);
      return;
    }

    setBookingsLoaded(false);

    eventBookingsAPI.getAll()
      .then(data => {
        const raw = data?.data?.data ?? data?.data ?? data ?? [];
        const map = {};
        (Array.isArray(raw) ? raw : []).forEach(b => {
          const eventId = b.event_id ?? b.event?.id;
          if (eventId) map[eventId] = b.id;
        });
        setMyBookings(map);
      })
      .catch(() => setMyBookings({}))
      .finally(() => setBookingsLoaded(true));

    eventRatingsAPI.getAll()
      .then(data => {
        const raw = data.data || data;
        const map = {};
        (Array.isArray(raw) ? raw : []).forEach(r => {
          if (r.user?.id === currentUser?.id || r.user_id === currentUser?.id) {
            map[r.event?.id ?? r.event_id] = r.rating ?? r.rating_value;
          }
        });
        setUserEventRatings(map);
      })
      .catch(() => {});
  }, [currentUser]);

  const handleRateEvent = async (eventId, ratingValue) => {
    if (!isLoggedIn) { setMsg("يرجى تسجيل الدخول أولاً"); setTimeout(() => setMsg(""), 2000); return; }
    try {
      await eventRatingsAPI.rate(eventId, ratingValue);
      setUserEventRatings(prev => ({ ...prev, [eventId]: ratingValue }));
      setEvents(prev => prev.map(e => {
        if (e.id !== eventId) return e;
        const oldAvg = parseFloat(e.ratings_avg || 0);
        const newAvg = oldAvg === 0 ? ratingValue : (oldAvg + ratingValue) / 2;
        return { ...e, ratings_avg: newAvg.toFixed(1) };
      }));
    } catch (err) {
      setMsg(err.message || "حدث خطأ أثناء التقييم");
      setTimeout(() => setMsg(""), 2500);
    }
  };

  const toggleEvent = async (eventId) => {
    if (!isLoggedIn) { setMsg("يرجى تسجيل الدخول أولاً"); setTimeout(() => setMsg(""), 2000); return; }
    const event = events.find(e => e.id === eventId);
    if (!event) return;

    if (myBookings[eventId]) {
      try {
        await eventBookingsAPI.cancel(myBookings[eventId]);
        setMyBookings(prev => { const n = { ...prev }; delete n[eventId]; return n; });
        setEvents(prev => prev.map(e => e.id === eventId ? {
          ...e,
          seats_report: {
            ...e.seats_report,
            reserved_seats: (e.seats_report?.reserved_seats || 1) - 1,
            remaining_seats: (e.seats_report?.remaining_seats || 0) + 1,
            is_full: false,
          }
        } : e));
      } catch (err) { setMsg(err.message); setTimeout(() => setMsg(""), 2500); }
    } else {
      if (event.seats_report?.is_full) return;
      try {
        const data = await eventBookingsAPI.book(eventId);
        const bookingId = data?.data?.id ?? data?.id;
        if (!bookingId) throw new Error("لم يُرجع الخادم معرّف الحجز");
        setMyBookings(prev => ({ ...prev, [eventId]: bookingId }));
        setEvents(prev => prev.map(e => e.id === eventId ? {
          ...e,
          seats_report: {
            ...e.seats_report,
            reserved_seats: (e.seats_report?.reserved_seats || 0) + 1,
            remaining_seats: Math.max(0, (e.seats_report?.remaining_seats ?? e.seats_report?.total_seats ?? 0) - 1),
            is_full: (e.seats_report?.remaining_seats ?? 1) <= 1,
          }
        } : e));
      } catch (err) { setMsg(err.message); setTimeout(() => setMsg(""), 2500); }
    }
  };

  const typeColors = {
    "شعرية": "#556B2F",
    "مسرح أطفال": "#D6B85A",
    "توقيع كتب": "#7a8a50",
    "تاريخية": "#8a5a30",
    "سياسية": "#4a6010",
    "متنوعة": "#7a6a40",
  };

  // ── الترتيب التفاعلي للفعاليات ──
  const sortedEvents = [...events].sort((a, b) => {
    if (sortBy === "most_booked") {
      return (b.seats_report?.reserved_seats ?? 0) - (a.seats_report?.reserved_seats ?? 0);
    }
    if (sortBy === "highest_rated") {
      return parseFloat(b.ratings_avg ?? 0) - parseFloat(a.ratings_avg ?? 0);
    }
    return 0;
  });

  if (loading) return (
    <div className="page-container" style={{ textAlign: "center", padding: 60, color: "#7a8a50" }}>
      جاري التحميل...
    </div>
  );

  return (
    <div className="page-container">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 24 }}>
        <h1 className="page-title" style={{ margin: 0 }}>الفعاليات</h1>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ fontSize: 13, color: "#7a8a50", fontWeight: 600 }}>ترتيب حسب:</span>
          {[
            { id: "default",        label: "الافتراضي" },
            { id: "most_booked",    label: "🔥 الأكثر إقبالاً" },
            { id: "highest_rated",  label: "⭐ الأعلى تقييماً" },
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
      </div>

      {msg && (
        <div style={{
          background: "#fee8e8", border: "1px solid #e05050",
          borderRadius: 8, padding: "10px", marginBottom: 16,
          fontSize: 13, color: "#c03030",
        }}>
          {msg}
        </div>
      )}

      {events.length === 0 && (
        <p style={{ textAlign: "center", color: "#a09070" }}>لا توجد فعاليات متاحة حالياً</p>
      )}

      <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
          {sortedEvents.filter((_, i) => i % 2 === 0).map(event => (
            <EventCard
              key={event.id}
              event={event}
              isBooked={bookingsLoaded && !!myBookings[event.id]}
              userRating={userEventRatings[event.id] || 0}
              onToggleBook={toggleEvent}
              onRate={handleRateEvent}
              typeColors={typeColors}
              currentUser={currentUser}
              isLoggedIn={isLoggedIn}
            />
          ))}
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
          {sortedEvents.filter((_, i) => i % 2 !== 0).map(event => (
            <EventCard
              key={event.id}
              event={event}
              isBooked={bookingsLoaded && !!myBookings[event.id]}
              userRating={userEventRatings[event.id] || 0}
              onToggleBook={toggleEvent}
              onRate={handleRateEvent}
              typeColors={typeColors}
              currentUser={currentUser}
              isLoggedIn={isLoggedIn}
            />
          ))}
        </div>
      </div>
    </div>
  );
}