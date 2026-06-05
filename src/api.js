const BASE_URL = "http://localhost:8000/api/v1";

async function request(endpoint, options = {}) {
  const token = localStorage.getItem("token");
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });

  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    const text = await res.text();
    throw new Error(
      `الخادم أرجع استجابة غير متوقعة (${res.status}). تأكد من تشغيل الباك-إند على localhost:8000`
    );
  }

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "حدث خطأ في الاتصال بالسيرفر");
  return data;
}

export const authAPI = {
  login: (email, password) =>
    request("/login", {
      method: "POST",
      body: JSON.stringify({ email, password, confirmPassword: password }),
    }),
  logout: () => request("/logout", { method: "POST" }),
  register: (data) => request("/register", { method: "POST", body: JSON.stringify(data) }),
  // ✅ تسجيل زائر عادي — يدخل مباشرة
  registerVisitor: (data) => request("/register/visitor", { method: "POST", body: JSON.stringify(data) }),
  // ✅ طلب حساب ناشر — يُرسل publisher_id لـ /register وينتظر موافقة الأدمن
  requestPublisher: (data) => request("/register", { method: "POST", body: JSON.stringify(data) }),
  getProfile: (id) => request(`/users/profile/${id}`),
  updateProfile: (id, data) =>
    request(`/users/profile/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};

export const booksAPI = {
  getAll: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/books${q ? "?" + q : ""}`);
  },
  getOne: (id) => request(`/books/${id}`),
  create: (data) => {
    const token = localStorage.getItem("token");
    const formData = new FormData();

    const imageFile = data._imageFile || null;
    const payload = { ...data };
    delete payload._imageFile;

    Object.entries(payload).forEach(([k, v]) => {
      if (Array.isArray(v)) {
        v.forEach((item) => formData.append(`${k}[]`, item));
      } else if (v !== null && v !== undefined && v !== "") {
        formData.append(k, v);
      }
    });

    if (imageFile) formData.append("cover_image", imageFile);

    return fetch(`${BASE_URL}/books`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    }).then(async (res) => {
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error(`خطأ في حفظ الكتاب (${res.status}).`);
      }
      const d = await res.json();
      if (!res.ok) throw new Error(d.message || "حدث خطأ في حفظ الكتاب");
      return d;
    });
  },
  update: (id, data) =>
    request(`/books/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => request(`/books/${id}`, { method: "DELETE" }),
};

export const publishersAPI = {
  getAll: () => request("/publishers"),
  getOne: (id) => request(`/publishers/${id}`),
  create: (data) => request("/publishers", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => request(`/publishers/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => request(`/publishers/${id}`, { method: "DELETE" }),
};

export const eventsAPI = {
  getAll: () => request("/events"),
  getOne: (id) => request(`/events/${id}`),
  create: (data) => request("/events", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => request(`/events/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => request(`/events/${id}`, { method: "DELETE" }),
};

export const eventRatingsAPI = {
  getAll: () => request("/event-ratings"),
  rate: (eventId, ratingValue) =>
    request("/event-ratings", {
      method: "POST",
      body: JSON.stringify({ event_id: eventId, rating_value: ratingValue }),
    }),
  delete: (id) => request(`/event-ratings/${id}`, { method: "DELETE" }),
};

export const eventCommentsAPI = {
  getAll: () => request("/event-comments"),
  add: (eventId, content, parentId = null) =>
    request("/event-comments", {
      method: "POST",
      body: JSON.stringify({
        event_id: eventId,
        content,
        comment_body: content,
        ...(parentId ? { parent_id: parentId } : {}),
      }),
    }),
  delete: (id) => request(`/event-comments/${id}`, { method: "DELETE" }),
};

export const eventBookingsAPI = {
  getAll: () => request("/event-bookings"),
  book: (eventId) =>
    request("/event-bookings", {
      method: "POST",
      body: JSON.stringify({ event_id: eventId }),
    }),
  cancel: (bookingId) => request(`/event-bookings/${bookingId}`, { method: "DELETE" }),
};

export const favoritesAPI = {
  getAll: () => request("/favorites"),
  toggle: (bookId) =>
    request("/favorites", {
      method: "POST",
      body: JSON.stringify({ book_id: bookId }),
    }),
};

export const ratingsAPI = {
  rate: (bookId, ratingValue) =>
    request("/book-ratings", {
      method: "POST",
      body: JSON.stringify({ book_id: bookId, rating_value: ratingValue }),
    }),
};

export const commentsAPI = {
  getAll: () => request("/book-comments"),
  add: (bookId, content) =>
    request("/book-comments", {
      method: "POST",
      body: JSON.stringify({ book_id: bookId, content }),
    }),
  reply: (bookId, content, parentId) =>
    request("/book-comments", {
      method: "POST",
      body: JSON.stringify({ book_id: bookId, content, parent_id: parentId }),
    }),
  delete: (id) => request(`/book-comments/${id}`, { method: "DELETE" }),
};

export const categoriesAPI = {
  getAll: () => request("/categories"),
  getOne: (id) => request(`/categories/${id}`),
  create: (data) => request("/categories", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => request(`/categories/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => request(`/categories/${id}`, { method: "DELETE" }),
};

export const authorsAPI = {
  getAll: () => request("/authors"),
  getOne: (id) => request(`/authors/${id}`),
  create: async (name, gender = "male") => {
    const token = localStorage.getItem("token");

    // المحاولة الأولى: JSON (الأنظف والأكثر توافقاً)
    try {
      const res = await fetch(`${BASE_URL}/authors`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, gender }),
      });
      const contentType = res.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        const d = await res.json();
        if (res.ok) return d;
        if (d?.data?.id) return d.data;
        if (d?.id) return d;
      }
    } catch (_) { /* تجاهل وجرب FormData */ }

    // المحاولة الثانية: FormData
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("gender", gender);
      const res = await fetch(`${BASE_URL}/authors`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const contentType = res.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        const d = await res.json();
        if (res.ok) return d;
        if (d?.data?.id) return d.data;
        if (d?.id) return d;
      }
    } catch (_) { /* تجاهل */ }

    // المحاولة الثالثة: أعد جلب القائمة لعل الإنشاء نجح رغم خطأ الاستجابة
    try {
      const listRes = await fetch(`${BASE_URL}/authors`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (listRes.ok) {
        const listData = await listRes.json();
        const authors = Array.isArray(listData?.data ?? listData) ? (listData?.data ?? listData) : [];
        const found = authors.find(
          (a) => a.name?.trim().toLowerCase() === name.trim().toLowerCase()
        );
        if (found) return found;
      }
    } catch (_) { /* تجاهل */ }

    // إذا فشل كل شيء: أرجع null — الكود في Publisherdashboard سيتعامل معه
    return null;
  },
  update: (id, data) => request(`/authors/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => request(`/authors/${id}`, { method: "DELETE" }),
};

export const boothsAPI = {
  getAll: () => request("/booths"),
  getOne: (id) => request(`/booths/${id}`),
  create: (data) => request("/booths", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => request(`/booths/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => request(`/booths/${id}`, { method: "DELETE" }),
};

export const hallsAPI = {
  getAll: () => request("/halls"),
  getOne: (id) => request(`/halls/${id}`),
  create: (data) => request("/halls", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => request(`/halls/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => request(`/halls/${id}`, { method: "DELETE" }),
};

export const fairEditionsAPI = {
  getAll: () => request("/fair-editions"),
  getOne: (id) => request(`/fair-editions/${id}`),
  create: (data) => request("/fair-editions", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => request(`/fair-editions/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => request(`/fair-editions/${id}`, { method: "DELETE" }),
};

export const fairEditionPublishersAPI = {
  getAll: () => request("/fair-edition-publishers"),
  getOne: (id) => request(`/fair-edition-publishers/${id}`),
  create: (data) => request("/fair-edition-publishers", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => request(`/fair-edition-publishers/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => request(`/fair-edition-publishers/${id}`, { method: "DELETE" }),
};

export const rolesAPI = {
  getAll: () => request("/roles"),
  getOne: (id) => request(`/roles/${id}`),
  create: (data) => request("/roles", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => request(`/roles/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => request(`/roles/${id}`, { method: "DELETE" }),
};

export const permissionsAPI = {
  getAll: () => request("/permissions"),
  getOne: (id) => request(`/permissions/${id}`),
  create: (data) => request("/permissions", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => request(`/permissions/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => request(`/permissions/${id}`, { method: "DELETE" }),
};

export const usersAPI = {
  getAll: () => request("/users"),
  getOne: (id) => request(`/users/profile/${id}`),
  update: (id, data) => request(`/users/profile/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => request(`/users/profile/${id}`, { method: "DELETE" }),
};

export const recommendationsAPI = {
  get: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/recommendations${q ? "?" + q : ""}`);
  },
};

export const dashboardAPI = {
  getStats: () => request("/dashboard/stats"),
  getPendingRequests: () => request("/dashboard/pending-requests"),
  handleRequest: (data) =>
    request("/dashboard/handle-request", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  // ✅ طلبات حسابات الناشرين
  getPublisherRequests: () => request("/publisher-requests"),
  approvePublisherRequest: (id) => request(`/publisher-requests/${id}/approve`, { method: "POST" }),
  rejectPublisherRequest: (id) => request(`/publisher-requests/${id}/reject`, { method: "POST" }),
};

// ✅ notificationsAPI — بدون delete (غير موجود في الباكند)
export const notificationsAPI = {
  getAll:      ()    => request("/notifications"),
  markRead:    (id)  => request(`/notifications/${id}`, {
    method: "PUT",
    body: JSON.stringify({ status: "read" }),
  }),
  markAllRead: ()    => request("/notifications/mark-all-read", { method: "PATCH" }),
};

export const mapAPI = {
  getOverview: () => request("/map/overview"),
  search: (q) => request(`/map/search?search_query=${encodeURIComponent(q)}`),
};

// ✅ publisherRequestsAPI — للاستخدام في Admin.jsx
export const publisherRequestsAPI = {
  getAll:  () => request("/publisher-requests"),
  approve: (id) => request(`/publisher-requests/${id}/approve`, { method: "POST" }),
  reject:  (id) => request(`/publisher-requests/${id}/reject`,  { method: "POST" }),
};