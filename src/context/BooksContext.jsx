import { createContext, useContext, useState, useEffect } from "react";
import { booksAPI, favoritesAPI, ratingsAPI, commentsAPI, dashboardAPI } from "../api";
import { useAuth } from "./AuthContext";

const BooksContext = createContext(null);

export function BooksProvider({ children }) {
  const { currentUser, isLoggedIn, isAdmin } = useAuth();
  const [books, setBooks] = useState([]);
  const [comments, setComments] = useState({});
  const [pendingRequests, setPendingRequests] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [userRatings, setUserRatings] = useState({});
  const [loadingBooks, setLoadingBooks] = useState(true);

  useEffect(() => { fetchBooks(); }, []);
  useEffect(() => { fetchAllComments(); }, []);
  useEffect(() => {
    if (isLoggedIn()) {
      fetchFavorites();
      if (isAdmin && isAdmin()) {
        fetchPendingRequests();
      }
    } else {
      setFavorites([]);
      setPendingRequests([]);
    }
  }, [currentUser]);

  const fetchBooks = async (params = {}) => {
    setLoadingBooks(true);
    try {
      const data = await booksAPI.getAll(params);
      const raw = data?.data?.data ?? data?.data ?? data ?? [];
      const mapped = (Array.isArray(raw) ? raw : []).map(b => ({
        ...b,
        publisherId: b.publishers?.[0]?.id ?? null,
        cover:       b.cover_image ?? null,
        rating:      parseFloat(b.avg_rating ?? 0),
        ratingCount: b.book_ratings_count ?? 0,
        available:   true,
      }));
      setBooks(mapped);
    } catch (_) {}
    setLoadingBooks(false);
  };

  const fetchAllComments = async () => {
    try {
      const data = await commentsAPI.getAll();
      const raw = data.data || data;
      const commentsMap = {};
      (Array.isArray(raw) ? raw : []).forEach(c => {
        const bookId = c.book_id;
        if (!commentsMap[bookId]) commentsMap[bookId] = [];
        commentsMap[bookId].push({
          id: c.id, userId: c.user?.id,
          userName: c.user?.name || "مجهول",
          text: c.content, likes: 0, likedBy: [],
          date: c.created_at ? c.created_at.split("T")[0] : "",
          replies: (c.replies || []).map(r => ({
            id: r.id, userId: r.user?.id,
            userName: r.user?.name || "مجهول",
            text: r.content, likes: 0, likedBy: [],
            date: r.created_at ? r.created_at.split("T")[0] : "",
          })),
        });
      });
      setComments(commentsMap);
    } catch (_) {}
  };

  const fetchFavorites = async () => {
    try {
      const data = await favoritesAPI.getAll();
      const raw = data.data || data;
      setFavorites((Array.isArray(raw) ? raw : []).map(f => f.book_id ?? f.id));
    } catch (_) {}
  };

  const fetchPendingRequests = async () => {
    try {
      const data = await dashboardAPI.getPendingRequests();
      const boothReservations = data?.data?.pending_booth_reservations ?? [];
      const normalized = boothReservations.map(b => ({
        id: b.id,
        type: "booth",
        status: "pending",
        boothData: b,
        date: b.created_at ?? new Date().toISOString(),
      }));
      setPendingRequests(normalized);
    } catch (_) {
      setPendingRequests([]);
    }
  };

  const addBook = async (bookData, isAdminUser = false) => {
    if (isAdminUser) {
      try {
        await booksAPI.create(bookData);
        await fetchBooks();
        return { success: true };
      } catch (err) {
        return { success: false, message: err.message };
      }
    } else {
      // ناشر — طلب معلق مع عرض مؤقت في الصفحة
      const localBook = {
        id: `pending_${Date.now()}`,
        title: bookData.title,
        description: bookData.description,
        cover: bookData._imageFile
          ? URL.createObjectURL(bookData._imageFile)
          : bookData.cover ?? null,
        authors: bookData.author_names?.map((n, i) => ({ id: i, name: n })) ?? [],
        categories: [],
        publishers: [],
        rating: 0,
        ratingCount: 0,
        price: bookData.price ?? 0,
        publication_year: bookData.publication_year,
        language: bookData.language,
        available: true,
        publisherId: null,
        _pending: true,
      };

      const request = {
        id: Date.now(),
        type: "add",
        bookData,
        localBook,
        status: "pending",
        date: new Date().toISOString(),
      };

      setPendingRequests(prev => [...prev, request]);
      setBooks(prev => [...prev, localBook]);

      return { success: true, pending: true };
    }
  };

  const deleteBook = async (bookId, isAdminUser = false, publisherId = null) => {
    const book = books.find(b => b.id === bookId);
    if (!book) return { success: false };
    if (isAdminUser) {
      try {
        await booksAPI.delete(bookId);
        setBooks(prev => prev.filter(b => b.id !== bookId));
        return { success: true };
      } catch (err) {
        return { success: false, message: err.message };
      }
    } else if (publisherId && book.publisherId === publisherId) {
      const request = {
        id: Date.now(),
        type: "delete",
        bookId,
        bookTitle: book.title,
        status: "pending",
        date: new Date().toISOString(),
      };
      setPendingRequests(prev => [...prev, request]);
      return { success: true, pending: true };
    }
    return { success: false };
  };

  const approveRequest = async (requestId) => {
    const req = pendingRequests.find(r => r.id === requestId);
    if (!req) return;

    if (req.type === "booth") {
      try {
        await dashboardAPI.handleRequest({
          target_type: "booth",
          target_id: req.id,
          action: "approve",
          publisher_id: req.boothData?.publisher_id,
        });
        await fetchPendingRequests();
      } catch (_) {}
      return;
    }

    if (req.type === "add") {
      try {
        await booksAPI.create(req.bookData);
        // احذف الكتاب المؤقت واجلب الحقيقي من الـ API
        if (req.localBook) {
          setBooks(prev => prev.filter(b => b.id !== req.localBook.id));
        }
        await fetchBooks();
      } catch (_) {}
    } else if (req.type === "delete") {
      try {
        await booksAPI.delete(req.bookId);
        setBooks(prev => prev.filter(b => b.id !== req.bookId));
      } catch (_) {}
    }

    setPendingRequests(prev => prev.map(r =>
      r.id === requestId ? { ...r, status: "approved" } : r
    ));
  };

  const rejectRequest = async (requestId) => {
    const req = pendingRequests.find(r => r.id === requestId);
    if (req?.type === "booth") {
      try {
        await dashboardAPI.handleRequest({
          target_type: "booth",
          target_id: req.id,
          action: "reject",
          publisher_id: req.boothData?.publisher_id,
        });
        await fetchPendingRequests();
      } catch (_) {}
      return;
    }

    // إذا كان طلب إضافة معلق، احذف الكتاب المؤقت من الـ state
    if (req?.type === "add" && req.localBook) {
      setBooks(prev => prev.filter(b => b.id !== req.localBook.id));
    }

    setPendingRequests(prev => prev.map(r =>
      r.id === requestId ? { ...r, status: "rejected" } : r
    ));
  };

  const addComment = async (bookId, userId, userName, text) => {
    try {
      const data = await commentsAPI.add(bookId, text);
      const newComment = {
        id: data.data?.id ?? Date.now(), userId, userName,
        text: data.data?.content ?? text,
        likes: 0, likedBy: [], replies: [],
        date: new Date().toISOString().split("T")[0],
      };
      setComments(prev => ({ ...prev, [bookId]: [...(prev[bookId] || []), newComment] }));
    } catch (_) {}
  };

  const addReply = async (bookId, commentId, userId, userName, text) => {
    try {
      const data = await commentsAPI.reply(bookId, text, commentId);
      const newReply = {
        id: data.data?.id ?? Date.now(), userId, userName,
        text: data.data?.content ?? text,
        likes: 0, likedBy: [],
        date: new Date().toISOString().split("T")[0],
      };
      setComments(prev => ({
        ...prev,
        [bookId]: (prev[bookId] || []).map(c =>
          c.id === commentId ? { ...c, replies: [...(c.replies || []), newReply] } : c
        ),
      }));
    } catch (_) {
      const newReply = { id: Date.now(), userId, userName, text, likes: 0, likedBy: [] };
      setComments(prev => ({
        ...prev,
        [bookId]: (prev[bookId] || []).map(c =>
          c.id === commentId ? { ...c, replies: [...(c.replies || []), newReply] } : c
        ),
      }));
    }
  };

  const deleteComment = async (bookId, commentId) => {
    try {
      await commentsAPI.delete(commentId);
      setComments(prev => ({
        ...prev,
        [bookId]: (prev[bookId] || []).filter(c => c.id !== commentId),
      }));
    } catch (_) {}
  };

  const toggleLike = (bookId, commentId, userId, replyId = null) => {
    setComments(prev => ({
      ...prev,
      [bookId]: prev[bookId].map(c => {
        if (c.id === commentId) {
          if (replyId) {
            return {
              ...c, replies: c.replies.map(r => {
                if (r.id === replyId) {
                  const liked = r.likedBy.includes(userId);
                  return {
                    ...r,
                    likes: liked ? r.likes - 1 : r.likes + 1,
                    likedBy: liked ? r.likedBy.filter(id => id !== userId) : [...r.likedBy, userId],
                  };
                }
                return r;
              }),
            };
          }
          const liked = c.likedBy.includes(userId);
          return {
            ...c,
            likes: liked ? c.likes - 1 : c.likes + 1,
            likedBy: liked ? c.likedBy.filter(id => id !== userId) : [...c.likedBy, userId],
          };
        }
        return c;
      }),
    }));
  };

  const rateBook = async (bookId, userId, rating) => {
    try {
      await ratingsAPI.rate(bookId, rating);
      setUserRatings(prev => ({ ...prev, [`${userId}_${bookId}`]: rating }));
      await fetchBooks();
    } catch (_) {}
  };

  const toggleFavorite = async (bookId) => {
    try {
      await favoritesAPI.toggle(bookId);
      setFavorites(prev =>
        prev.includes(bookId) ? prev.filter(id => id !== bookId) : [...prev, bookId]
      );
    } catch (_) {}
  };

  const isFavorite = (bookId) => favorites.includes(bookId);

  return (
    <BooksContext.Provider value={{
      books, comments, pendingRequests, favorites, userRatings, loadingBooks,
      fetchBooks, addBook, deleteBook, approveRequest, rejectRequest,
      addComment, addReply, deleteComment, toggleLike, rateBook, toggleFavorite, isFavorite,
    }}>
      {children}
    </BooksContext.Provider>
  );
}

export const useBooks = () => useContext(BooksContext);