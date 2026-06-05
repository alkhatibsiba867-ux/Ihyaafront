import { createContext, useContext, useState, useEffect } from "react";
import { authAPI } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("user");
    if (saved) {
      try { setCurrentUser(JSON.parse(saved)); } catch (_) {}
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const data = await authAPI.login(email, password);
      const user = data.data;
      const token = data.access_token;

      const roleName = (
        user?.role_info?.name ?? user?.role_info?.role_name ?? ""
      ).toLowerCase().trim();

      if (roleName === "publisher" && user?.is_approved === false) {
        return {
          success: false,
          notApproved: true,
          message: "حسابك قيد المراجعة. يرجى انتظار موافقة المدير قبل تسجيل الدخول.",
        };
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      setCurrentUser(user);
      return { success: true, user };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const logout = async () => {
    try { await authAPI.logout(); } catch (_) {}
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setCurrentUser(null);
  };

  const updateProfile = async (updates) => {
    try {
      const data = await authAPI.updateProfile(currentUser.id, updates);
      const updated = { ...currentUser, ...data.data };
      setCurrentUser(updated);
      localStorage.setItem("user", JSON.stringify(updated));
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const getRoleName = () =>
    (currentUser?.role_info?.name ?? currentUser?.role_info?.role_name ?? "").toLowerCase().trim();

  const canAddBook    = () => ["publisher", "admin"].includes(getRoleName());
  const canDeleteBook = (bookPublisherId) => {
    if (getRoleName() === "admin") return true;
    if (getRoleName() === "publisher" && currentUser?.publisher_id === bookPublisherId) return true;
    return false;
  };
  const isAdmin     = () => getRoleName() === "admin";
  const isPublisher = () => getRoleName() === "publisher";
  const isLoggedIn  = () => !!currentUser;

  if (loading) return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "#f5f2e8",
      fontFamily: "'Tajawal', sans-serif",
      fontSize: 18,
      color: "#7a8a50",
    }}>
      جاري التحميل...
    </div>
  );

  return (
    <AuthContext.Provider value={{
      currentUser, loading,
      login, logout, updateProfile,
      canAddBook, canDeleteBook,
      isAdmin, isPublisher, isLoggedIn,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);