import { createContext, useContext, useState, useEffect, useRef } from "react";
import { booksAPI, favoritesAPI, ratingsAPI, commentsAPI, dashboardAPI, mapAPI, boothsAPI, hallsAPI } from "../api";
import { useAuth } from "./AuthContext";

const BooksContext = createContext(null);

export function BooksProvider({ children }) {
  const { currentUser, isLoggedIn, isAdmin } = useAuth();
  const [books, setBooks] = useState([]);
  const [comments, setComments] = useState({});
  const [pendingRequests, setPendingRequests] = useState([]);
  const [publisherRequests, setPublisherRequests] = useState([]); 
  const [favorites, setFavorites] = useState([]);
  const [userRatings, setUserRatings] = useState({});
  const [loadingBooks, setLoadingBooks] = useState(true);
  const [loadingFavorites, setLoadingFavorites] = useState(true); 
  const [halls, setHalls] = useState([]);          

  const prevUserIdRef = useRef(undefined);

  useEffect(() => { fetchBooks(); fetchHalls(); }, []);

  useEffect(() => {
    const currentId = currentUser?.id ?? null;
    const prevId    = prevUserIdRef.current;

    const isFirstRender = prevId === undefined;
    prevUserIdRef.current = currentId;

    if (!isFirstRender && currentId === prevId) return;

    if (currentId) {
      fetchFavorites();
      fetchPendingRequestsIfAdmin();
      fetchPublisherRequestsIfAdmin(); 
    } else {
      setFavorites([]);
      setPendingRequests([]);
      setPublisherRequests([]);
      setUserRatings({});
      setLoadingFavorites(false); 
    }
  }, [currentUser]);

  useEffect(() => { fetchAllComments(); }, []);


  
  const fetchBooks = async (params = {}) => {
    setLoadingBooks(true);
    try {
      const data = await booksAPI.getAll(params);
      const raw  = data?.data?.data ?? data?.data ?? data ?? [];
      const mapped = (Array.isArray(raw) ? raw : []).map(b => ({
        ...b,
        publisherId: b.publishers?.[0]?.id ?? null,
        cover:       b.cover_image ?? null,
        rating:      parseFloat(b.avg_rating ?? 0),
        ratingCount: b.book_ratings_count ?? 0,
        myRating:    b.user_rating ?? b.my_rating ?? null,
        available:   true,
      }));
      setBooks(mapped);

      if (currentUser?.id) {
        const ratingsMap = {};
        mapped.forEach(b => {
          if (b.myRating) ratingsMap[`${currentUser.id}_${b.id}`] = b.myRating;
        });
        if (Object.keys(ratingsMap).length > 0) {
          setUserRatings(prev => ({ ...prev, ...ratingsMap }));
        }
      }
    } catch (_) {}
    setLoadingBooks(false);
  };


  const fetchHalls = async () => {
    try {
      const res = await hallsAPI.getAll();

      const raw = res?.data ?? res ?? [];
      setHalls(Array.isArray(raw) ? raw : []);
    } catch (_) {}
  };


  const updateBoothStatus = (boothId, newStatus) => {
    setHalls(prev => prev.map(hall => ({
      ...hall,
      booths: (hall.booths || []).map(b =>
        b.id === boothId ? { ...b, booking_status: newStatus } : b
      ),
    })));
  };

  const fetchAllComments = async () => {
    try {
      const data = await commentsAPI.getAll();
      const raw  = data?.data?.data ?? data?.data ?? data ?? [];
      const list = Array.isArray(raw) ? raw : [];


      if (list.length > 0) {
        console.log("📝 [DEBUG] first comment from API:", JSON.stringify(list[0], null, 2));
      }

      const extractText = (c) =>
        c?.comment ?? c?.comment_body ?? c?.content ?? c?.body ?? c?.text ?? c?.message ?? "";

      const mapComment = (c) => ({
        id:       c.id,
        userId:   c.user?.id ?? c.user_id,
        userName: c.user?.name ?? c.user?.username ?? c.username ?? "مجهول",
        text:     extractText(c),
        likes:    c.likes_count ?? c.likes ?? 0,
        likedBy:  c.liked_by_users ?? c.liked_by ?? [],
        date:     (c.created_at ?? c.posted_at ?? "").split("T")[0],
        replies:  [],
      });

      const commentsMap = {};


      const roots   = list.filter(c => !c.parent_id);
      const replies = list.filter(c =>  c.parent_id);

      roots.forEach(c => {
        const bookId = c.book_id ?? c.book?.id;
        if (!bookId) return;
        if (!commentsMap[bookId]) commentsMap[bookId] = [];

        const mapped = mapComment(c);


        const embedded = c.replies ?? c.children ?? [];
        mapped.replies = embedded.map(r => mapComment(r));

        commentsMap[bookId].push(mapped);
      });


      replies.forEach(r => {
        const bookId = r.book_id ?? r.book?.id;
        if (!bookId || !commentsMap[bookId]) return;
        const parent = commentsMap[bookId].find(c => c.id === r.parent_id);
        if (parent && !parent.replies.find(x => x.id === r.id)) {
          parent.replies.push(mapComment(r));
        }
      });

      setComments(commentsMap);
    } catch (err) {
      console.error("fetchAllComments error:", err);
    }
  };

  const fetchFavorites = async () => {
    setLoadingFavorites(true); 
    
    try {
      const data = await favoritesAPI.getAll();
      const raw  = data.data || data;
      setFavorites((Array.isArray(raw) ? raw : []).map(f => f.book_id ?? f.id));
    } catch (_) {}
    setLoadingFavorites(false); 
    
  };

  const fetchPendingRequestsIfAdmin = async () => {
    if (!isAdmin || !isAdmin()) return;
    try {
      const data = await dashboardAPI.getPendingRequests();
      const boothReservations = data?.data?.pending_booth_reservations ?? [];
      setPendingRequests(boothReservations.map(b => ({
        id: b.id, type: "booth", status: "pending",
        boothData: b, date: b.created_at ?? new Date().toISOString(),
      })));
    } catch (_) {
      setPendingRequests([]);
    }
  };


  const fetchPublisherRequestsIfAdmin = async () => {
    if (!isAdmin || !isAdmin()) return;
    try {
      const data = await dashboardAPI.getPublisherRequests();
      const raw = data?.data ?? data ?? [];
      setPublisherRequests(Array.isArray(raw) ? raw : []);
    } catch (_) {

      try {
        const saved = localStorage.getItem("publisher_requests");
        if (saved) setPublisherRequests(JSON.parse(saved));
      } catch (__) {}
    }
  };


  const addBook = async (bookData, isAdminUser = false) => {
    try {
      const res = await booksAPI.create(bookData);
      // ✅ fetchBooks تُعيد تحميل الكل مع الـ mapping الصحيح (cover_image → cover)
      // لا نُعيد setBooks بعدها لأن ذلك يُستبدل النتيجة بـ state قديم بدون cover
      await fetchBooks();
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const deleteBook = async (bookId, isAdminUser = false, publisherId = null) => {
    const book = books.find(b => b.id === bookId);
    if (!book) return { success: false };
    // ✅ Publisher يحذف مباشرة أيضاً
    try {
      await booksAPI.delete(bookId);
      setBooks(prev => prev.filter(b => b.id !== bookId));
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const approveRequest = async (requestId) => {
    const req = pendingRequests.find(r => r.id === requestId);
    if (!req) return;
    if (req.type === "booth") {
      try {
        await dashboardAPI.handleRequest({ target_type: "booth", target_id: req.id, action: "approve", publisher_id: req.boothData?.publisher_id });
        await fetchPendingRequestsIfAdmin();
      } catch (_) {}
      return;
    }
    setPendingRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: "approved" } : r));
  };

  const rejectRequest = async (requestId) => {
    const req = pendingRequests.find(r => r.id === requestId);
    if (req?.type === "booth") {
      try {
        await dashboardAPI.handleRequest({ target_type: "booth", target_id: req.id, action: "reject", publisher_id: req.boothData?.publisher_id });
        await fetchPendingRequestsIfAdmin();
      } catch (_) {}
      return;
    }
    setPendingRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: "rejected" } : r));
  };

  // ✅ الأدمن يوافق على طلب حساب ناشر
  const approvePublisherRequest = async (requestId) => {
    try {
      await dashboardAPI.approvePublisherRequest(requestId);
      setPublisherRequests(prev => prev.filter(r => r.id !== requestId));
      return { success: true };
    } catch (_) {
      // احتياط: تحديث محلي فقط
      const updated = publisherRequests.map(r =>
        r.id === requestId ? { ...r, status: "approved" } : r
      ).filter(r => r.id !== requestId);
      setPublisherRequests(updated);
      localStorage.setItem("publisher_requests", JSON.stringify(updated));
      return { success: true };
    }
  };

  // ✅ الأدمن يرفض طلب حساب ناشر
  const rejectPublisherRequest = async (requestId) => {
    try {
      await dashboardAPI.rejectPublisherRequest(requestId);
      setPublisherRequests(prev => prev.filter(r => r.id !== requestId));
      return { success: true };
    } catch (_) {
      const updated = publisherRequests.filter(r => r.id !== requestId);
      setPublisherRequests(updated);
      localStorage.setItem("publisher_requests", JSON.stringify(updated));
      return { success: true };
    }
  };

  // ─── التعليقات ────────────────────────────────────────────

  const addComment = async (bookId, userId, userName, text) => {
    try {
      const data = await commentsAPI.add(bookId, text);
      console.log("📝 [DEBUG] addComment response:", JSON.stringify(data, null, 2));
      const saved = data?.data ?? data ?? {};
      const newComment = {
        id:       saved?.id ?? Date.now(),
        userId, userName,
        text:     saved?.comment ?? saved?.comment_body ?? saved?.content ?? saved?.body ?? saved?.text ?? text,
        likes:    0, likedBy: [], replies: [],
        date:     new Date().toISOString().split("T")[0],
      };
      setComments(prev => ({
        ...prev,
        [bookId]: [...(prev[bookId] || []), newComment],
      }));
      return { success: true, comment: newComment };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const addReply = async (bookId, commentId, userId, userName, text) => {
    try {
      const data = await commentsAPI.reply(bookId, text, commentId);
      console.log("📝 [DEBUG] addReply response:", JSON.stringify(data, null, 2));
      const saved = data?.data ?? data ?? {};
      const newReply = {
        id:       saved?.id ?? Date.now(),
        userId, userName,
        text:     saved?.comment ?? saved?.comment_body ?? saved?.content ?? saved?.body ?? saved?.text ?? text,
        likes:    0, likedBy: [],
        date:     new Date().toISOString().split("T")[0],
      };
      setComments(prev => ({
        ...prev,
        [bookId]: (prev[bookId] || []).map(c =>
          c.id === commentId
            ? { ...c, replies: [...(c.replies || []), newReply] }
            : c
        ),
      }));
      return { success: true, reply: newReply };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const deleteComment = async (bookId, commentId) => {
    try {
      await commentsAPI.delete(commentId);
      setComments(prev => ({
        ...prev,
        [bookId]: (prev[bookId] || []).filter(c => c.id !== commentId),
      }));
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const deleteReply = async (bookId, commentId, replyId) => {
    try {
      await commentsAPI.delete(replyId);
      setComments(prev => ({
        ...prev,
        [bookId]: (prev[bookId] || []).map(c =>
          c.id === commentId
            ? { ...c, replies: (c.replies || []).filter(r => r.id !== replyId) }
            : c
        ),
      }));
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const toggleLike = (bookId, commentId, userId, replyId = null) => {
    setComments(prev => ({
      ...prev,
      [bookId]: (prev[bookId] || []).map(c => {
        if (c.id !== commentId) return c;
        if (replyId) {
          return {
            ...c,
            replies: c.replies.map(r => {
              if (r.id !== replyId) return r;
              const liked = r.likedBy.includes(userId);
              return {
                ...r,
                likes:   liked ? r.likes - 1 : r.likes + 1,
                likedBy: liked ? r.likedBy.filter(id => id !== userId) : [...r.likedBy, userId],
              };
            }),
          };
        }
        const liked = c.likedBy.includes(userId);
        return {
          ...c,
          likes:   liked ? c.likes - 1 : c.likes + 1,
          likedBy: liked ? c.likedBy.filter(id => id !== userId) : [...c.likedBy, userId],
        };
      }),
    }));
  };

  // ─── التقييم ─────────────────────────────────────────────

  const rateBook = async (bookId, userId, rating) => {
    setUserRatings(prev => ({ ...prev, [`${userId}_${bookId}`]: rating }));

    setBooks(prev => prev.map(b => {
      if (b.id !== bookId) return b;
      const oldCount  = b.ratingCount || 0;
      const oldRating = b.rating      || 0;
      const newCount  = oldCount + 1;
      const newRating = ((oldRating * oldCount) + rating) / newCount;
      return { ...b, rating: newRating, ratingCount: newCount, myRating: rating };
    }));

    try {
      await ratingsAPI.rate(bookId, rating);
    } catch (_) {
      setUserRatings(prev => {
        const next = { ...prev };
        delete next[`${userId}_${bookId}`];
        return next;
      });
    }
  };

  // ─── المفضلة ─────────────────────────────────────────────

  const toggleFavorite = async (bookId) => {
    setFavorites(prev =>
      prev.includes(bookId) ? prev.filter(id => id !== bookId) : [...prev, bookId]
    );
    try {
      await favoritesAPI.toggle(bookId);
    } catch (_) {
      setFavorites(prev =>
        prev.includes(bookId) ? prev.filter(id => id !== bookId) : [...prev, bookId]
      );
    }
  };

  const isFavorite = (bookId) => favorites.includes(bookId);

  // ✅ عدد الطلبات المعلّقة الكلي (أكشاك + طلبات ناشرين)
  const totalPendingCount = pendingRequests.length + publisherRequests.filter(r => r.status === "pending").length;

  return (
    <BooksContext.Provider value={{
      books, comments, pendingRequests, publisherRequests, favorites, userRatings, loadingBooks,
      loadingFavorites, // ✅ تصدير الـ state الجديد
      halls, fetchHalls, updateBoothStatus,
      totalPendingCount,
      fetchBooks, addBook, deleteBook, approveRequest, rejectRequest,
      approvePublisherRequest, rejectPublisherRequest, fetchPublisherRequestsIfAdmin,
      addComment, addReply, deleteComment, deleteReply, toggleLike,
      rateBook, toggleFavorite, isFavorite,
    }}>
      {children}
    </BooksContext.Provider>
  );
}

export const useBooks = () => useContext(BooksContext);
