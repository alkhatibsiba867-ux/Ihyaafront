import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  NavLink,
  useNavigate,
} from "react-router-dom";

// === الصور ==
import bgImage from "./assets/my-bg.jpg";
import imgAlchemist from "./assets/photo_2026-05-06_12-56-55.jpg";
import img1984 from "./assets/photo_2026-05-06_12-56-58.jpg";
import imgCrime from "./assets/photo_2026-05-06_12-57-00.jpg";
import imgLittlePrince from "./assets/photo_2026-05-06_12-57-02.jpg";
import imgMئةAm from "./assets/photo_2026-05-06_12-57-04.jpg";
import imgMiserables from "./assets/photo_2026-05-06_12-57-07.jpg";
import img1111 from "./assets/photo_2026-05-06_12-57-21.jpg";
import imgWhiteNights from "./assets/photo_2026-05-06_13-06-11.jpg";
import imgWuthering from "./assets/photo_2026-05-06_13-06-14.jpg";
import imgDonQuixote from "./assets/photo_2026-05-06_13-06-16.jpg";
import imgPride from "./assets/photo_2026-05-06_13-07-24.jpg";
import imgBovary from "./assets/photo_2026-05-06_13-12-51.jpg";

// ================= MAIN APP =================
function MainApp() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [userRole, setUserRole] = useState("guest");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState({ username: "", password: "", role: "user" });
  const [profileImage, setProfileImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const [ratings, setRatings] = useState({});
  const [comments, setComments] = useState({});
  const [commentInput, setCommentInput] = useState({});

  const [allBooks, setAllBooks] = useState([
    { id: "b1", volumeInfo: { title: "الخيميائي", authors: ["باولو كويلو"], imageLinks: { thumbnail: imgAlchemist } } },
    { id: "b2", volumeInfo: { title: "1984", authors: ["جورج أورويل"], imageLinks: { thumbnail: img1984 } } },
    { id: "b3", volumeInfo: { title: "الجريمة والعقاب", authors: ["دوستويفسكي"], imageLinks: { thumbnail: imgCrime } } },
    { id: "b4", volumeInfo: { title: "الأمير الصغير", authors: ["أنطوان دي سانت"], imageLinks: { thumbnail: imgLittlePrince } } },
    { id: "b5", volumeInfo: { title: "مئة عام من العزلة", authors: ["ماركيز"], imageLinks: { thumbnail: imgMئةAm } } },
    { id: "b6", volumeInfo: { title: "البؤساء", authors: ["فيكتور هوغو"], imageLinks: { thumbnail: imgMiserables } } },
    { id: "b7", volumeInfo: { title: "11:11", authors: ["يوسف جاسم"], imageLinks: { thumbnail: img1111 } } },
    { id: "b8", volumeInfo: { title: "الليالي البيضاء", authors: ["دوستويفسكي"], imageLinks: { thumbnail: imgWhiteNights } } },
    { id: "b9", volumeInfo: { title: "مرتفعات وذرينغ", authors: ["إميلي برونتي"], imageLinks: { thumbnail: imgWuthering } } },
    { id: "b10", volumeInfo: { title: "دون كيشوت", authors: ["ثيربانتس"], imageLinks: { thumbnail: imgDonQuixote } } },
    { id: "b11", volumeInfo: { title: "كبرياء وهوى", authors: ["جين أوستن"], imageLinks: { thumbnail: imgPride } } },
    { id: "b12", volumeInfo: { title: "مدام بوفاري", authors: ["فلوبير"], imageLinks: { thumbnail: imgBovary } } },
  ]);
  
  const [newBookForm, setNewBookForm] = useState({ title: "", authors: "" });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (query.trim()) {
        performSearch(query);
      } else {
        setBooks([]);
      }
    }, 600);
    return () => clearTimeout(delayDebounceFn);
  }, [query]);// --- وظيفة البحث المحدثة ---
  const performSearch = async (searchTerm) => {
    setIsLoading(true);
    // البحث المحلي
    const localResults = allBooks.filter(book => 
      book.volumeInfo.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.volumeInfo.authors?.[0]?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    try {
      const response = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(searchTerm)}&maxResults=20`);
      const data = await response.json();
      const googleResults = data.items || [];

      const combinedResults = [...localResults, ...googleResults.filter(gb => 
        !localResults.find(lb => lb.volumeInfo.title === gb.volumeInfo.title)
      )];

      setBooks(combinedResults);
    } catch (error) {
      console.error("Search Error:", error);
      setBooks(localResults);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = () => {
    if (!loginData.username.trim() || !loginData.password.trim()) {
      alert("يرجى ملء جميع الحقول");
      return;
    }
    setUserRole(loginData.role);
    setIsLoggedIn(true);
    navigate("/");
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserRole("guest");
    navigate("/");
  };

  const handleProfileImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setProfileImage(imageUrl);
    }
  };

  const handleSaveBook = (e) => {
    e.preventDefault();
    if (!newBookForm.title.trim()) return;

    if (editingId) {
      setAllBooks(allBooks.map(b => b.id === editingId ? 
        { ...b, volumeInfo: { ...b.volumeInfo, title: newBookForm.title, authors: [newBookForm.authors] } } : b));
      setEditingId(null);
    } else {
      const bookToAdd = {
        id: "custom-" + Date.now(),
        volumeInfo: { 
          title: newBookForm.title, 
          authors: [newBookForm.authors], 
          imageLinks: { thumbnail: "https://via.placeholder.com/150?text=Ihya+Book" } 
        }
      };
      setAllBooks([bookToAdd, ...allBooks]);
    }
    setNewBookForm({ title: "", authors: "" });
  };

  const deleteBook = (id) => {
    if (window.confirm("هل أنت متأكد من حذف هذا الكتاب من المكتبة؟")) {
      setAllBooks(allBooks.filter(b => b.id !== id));
    }
  };

  const startEdit = (book) => {
    setNewBookForm({ title: book.volumeInfo.title, authors: book.volumeInfo.authors[0] });
    setEditingId(book.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToFavorites = (book) => {
    if (!favorites.some((fav) => fav.id === book.id)) {
      setFavorites([...favorites, book]);
    }
  };

  const removeFromFavorites = (bookId) => {
    setFavorites(favorites.filter((fav) => fav.id !== bookId));
  };

  const handleRate = (bookId, value) => {
    setRatings({ ...ratings, [bookId]: value });
  };

  const handleAddComment = (bookId) => {
    if (!commentInput[bookId]?.trim()) return;
    const oldComments = comments[bookId] || [];
    setComments({
      ...comments,
      [bookId]: [...oldComments, { user: loginData.username, text: commentInput[bookId] }],
    });
    setCommentInput({ ...commentInput, [bookId]: "" });
  };

  return (
    <div style={{ ...styles.page, backgroundImage: `url(${bgImage}) `}}>
      <header style={styles.header}>
        <div style={styles.navRight}>
          <h2 style={{ fontSize: isMobile ? "20px" : "28px", margin: 0 }}>إحياء 📖</h2>
          <nav style={styles.navLinks}>
            <NavLink to="/" style={styles.navLinkStyle}><i className="fas fa-home"></i> {!isMobile && "الرئيسية"}</NavLink>
            <NavLink to="/books" style={styles.navLinkStyle}><i className="fas fa-book-open"></i> {!isMobile && "الكتب"}</NavLink>
            <NavLink to="/favorites" style={styles.navLinkStyle}><i className="fas fa-heart"></i> {!isMobile &&` المفضلة (${favorites.length})`}</NavLink>{isLoggedIn && <NavLink to="/profile" style={styles.navLinkStyle}><i className="fas fa-user-circle"></i> {!isMobile && "الملف الشخصي"}</NavLink>}
          </nav>
        </div>
        <div>
          {isLoggedIn ? (
            <button style={styles.loginBtn} onClick={handleLogout}>{isMobile ? <i className="fas fa-sign-out-alt"></i> : "تسجيل خروج"}</button>
          ) : (
            <NavLink to="/login"><button style={styles.loginBtn}>{isMobile ? <i className="fas fa-sign-in-alt"></i> : "دخول"}</button></NavLink>
          )}
        </div>
      </header>

      <Routes>
        <Route path="/" element={
          <main>
            <div style={styles.searchContainer}>
              <div style={styles.searchWrapper}>
                <i className="fas fa-search" style={styles.searchIcon}></i>
                <input 
                  type="text" 
                  placeholder="ابحثي عن كتابك المفضل هنا..." 
                  value={query} 
                  onChange={(e) => setQuery(e.target.value)} 
                  style={styles.input} 
                />
                {isLoading && <i className="fas fa-spinner fa-spin" style={styles.loadingIcon}></i>}
              </div>
            </div>
            
            <div style={styles.resultsGrid}>
              {isLoading ? (
                <div style={styles.emptyContainer}>
                  <h2 style={styles.emptyMsg}>جاري البحث عن كتابك... 🔍</h2>
                </div>
              ) : books.length > 0 ? (
                books.map((book) => (
                  <BookCard key={book.id} book={book} favorites={favorites} addToFavorites={addToFavorites} removeFromFavorites={removeFromFavorites} isLoggedIn={isLoggedIn} userRole={userRole} ratings={ratings} handleRate={handleRate} comments={comments} commentInput={commentInput} setCommentInput={setCommentInput} handleAddComment={handleAddComment} />
                ))
              ) : query.trim() !== "" ? (
                <div style={styles.emptyContainer}>
                   <h2 style={styles.emptyMsg}>عذراً لم أجده، يرجى المحاولة مرة أخرى 🧐</h2>
                </div>
              ) : (
                <div style={styles.emptyContainer}>
                   <h2 style={styles.emptyMsg}>اكتشفي عالم الكتب 📚</h2>
                </div>
              )}
            </div>
          </main>
        } />

        <Route path="/books" element={
          <div style={{ padding: isMobile ? "20px" : "40px" }}>
            <h2 style={styles.pageTitle}>أشهر الكتب العالمية</h2>
            {isLoggedIn && userRole === "author" && (
              <form onSubmit={handleSaveBook} style={styles.adminForm}>
                <h3>{editingId ? "تعديل الكتاب" : "إضافة كتاب جديد"}</h3>
                <div style={{display:'flex', gap:'10px', flexDirection: isMobile ? 'column' : 'row'}}>
                  <input type="text" placeholder="اسم الكتاب" value={newBookForm.title} onChange={(e) => setNewBookForm({...newBookForm, title: e.target.value})} style={styles.adminInput} />
                  <input type="text" placeholder="اسم المؤلف" value={newBookForm.authors} onChange={(e) => setNewBookForm({...newBookForm, authors: e.target.value})} style={styles.adminInput} />
                  <button type="submit" style={styles.addBtn}>{editingId ? "حفظ" : "إضافة"}</button>
                </div>
              </form>
            )}
            <div style={styles.resultsGrid}>
              {allBooks.map((book) => (
                <div key={book.id} style={{position: 'relative'}}>
                   <BookCard book={book} favorites={favorites} addToFavorites={addToFavorites} removeFromFavorites={removeFromFavorites} isLoggedIn={isLoggedIn} userRole={userRole} ratings={ratings} handleRate={handleRate} comments={comments} commentInput={commentInput} setCommentInput={setCommentInput} handleAddComment={handleAddComment}/>{isLoggedIn && userRole === "author" && (
                     <div style={styles.adminControls}>
                       <button onClick={() => startEdit(book)} style={styles.editBtn}><i className="fas fa-edit"></i></button>
                       <button onClick={() => deleteBook(book.id)} style={styles.delBtn}><i className="fas fa-trash"></i></button>
                     </div>
                   )}
                </div>
              ))}
            </div>
          </div>
        } />

        <Route path="/favorites" element={
          <div style={{ padding: isMobile ? "20px" : "40px" }}>
            <h2 style={styles.pageTitle}>قائمة المفضلات ♡</h2>
            <div style={styles.resultsGrid}>
              {favorites.length > 0 ? favorites.map((book) => (
                <BookCard key={book.id} book={book} favorites={favorites} addToFavorites={addToFavorites} removeFromFavorites={removeFromFavorites} isLoggedIn={isLoggedIn} userRole={userRole} ratings={ratings} handleRate={handleRate} comments={comments} commentInput={commentInput} setCommentInput={setCommentInput} handleAddComment={handleAddComment} />)) : <p style={styles.emptyMsg}>لا توجد كتب في المفضلة بعد.</p>}
            </div>
          </div>
        } />

        <Route path="/profile" element={<ProfilePage username={loginData.username} profileImage={profileImage} handleProfileImage={handleProfileImage} isMobile={isMobile} />} />

        <Route path="/login" element={
          <div style={styles.loginPage}>
            <div style={{...styles.loginBox, width: isMobile ? "90%" : "360px"}}>
              <h2 style={styles.loginTitle}><i className="fas fa-user-lock"></i> تسجيل الدخول</h2>
              <div style={styles.inputIconGroup}>
                <i className="fas fa-user" style={styles.fieldIcon}></i>
                <input type="text" placeholder="اسم المستخدم" style={styles.loginInputIcon} value={loginData.username} onChange={(e) => setLoginData({ ...loginData, username: e.target.value })} />
              </div>
              <div style={styles.inputIconGroup}>
                <i className="fas fa-key" style={styles.fieldIcon}></i>
                <input type="password" placeholder="كلمة المرور" style={styles.loginInputIcon} value={loginData.password} onChange={(e) => setLoginData({ ...loginData, password: e.target.value })} />
              </div>
              <select style={styles.loginInput} value={loginData.role} onChange={(e) => setLoginData({ ...loginData, role: e.target.value })}>
                <option value="user">مستخدم مسجل</option>
                <option value="publisher">دار نشر</option>
                <option value="author">مؤلف / أدمن</option>
              </select>
              <button style={styles.loginSubmit} onClick={handleLogin}>دخول آمن <i className="fas fa-shield-alt"></i></button>
            </div>
          </div>
        } />
      </Routes>
    </div>
  );
}

// ================= المكونات الفرعية =================
const ProfilePage = ({ username, profileImage, handleProfileImage, isMobile }) => (
  <div style={styles.profileContainer}>
    <div style={{...styles.profileHeader, width: isMobile ? "95%" : "420px"}}>
      <div style={styles.avatarCircle}>
        {profileImage ? <img src={profileImage} alt="profile" style={styles.profileImage} /> : <i className="fas fa-user" style={{ fontSize: "50px", color: "#4a5d23" }}></i>}
      </div>
      <label style={styles.uploadBtn}>
        <i className="fas fa-camera"></i> تغيير الصورة
        <input type="file" accept="image/*" onChange={handleProfileImage} style={{ display: "none" }} />
      </label>
      <h3 style={styles.profileTitle}>الملف الشخصي</h3>
      <p style={{ color: "#4a5d23", fontWeight: "bold" }}>{username || "صبا"}</p>
    </div>
    <div style={{...styles.profileList, width: isMobile ? "95%" : "450px"}}><ProfileItem icon="fas fa-heart" label="كتبي المفضلة" />
      <ProfileItem icon="fas fa-calendar-alt" label="جدول فعالياتي" />
      <ProfileItem icon="fas fa-cog" label="الإعدادات" isGreen={true} />
    </div>
  </div>
);

const ProfileItem = ({ icon, label, isGreen }) => (
  <div style={{ ...styles.profileItem, backgroundColor: isGreen ? "#4a5d23" : "rgba(74, 93, 35, 0.8)" }}>
    <div style={styles.itemContent}><span style={styles.itemLabel}>{label}</span></div>
    <div style={styles.itemIconBox}><i className={icon}></i></div>
  </div>
);

const BookCard = ({ book, favorites, addToFavorites, removeFromFavorites, isLoggedIn, userRole, ratings, handleRate, comments, commentInput, setCommentInput, handleAddComment }) => {
  const info = book.volumeInfo;
  const bookId = book.id;

  return (
    <div style={styles.card}>
      <div style={styles.imageContainer}>
        <img src={info.imageLinks?.thumbnail || "https://via.placeholder.com/150"} alt="book" style={styles.bookImage} />
      </div>
      <div style={styles.cardInfo}>
        <h4 style={styles.bookTitle}>{info.title}</h4>
        <p style={styles.authorText}>{info.authors?.join(", ")}</p>
        
        {isLoggedIn && (
          <div style={{ margin: "10px 0" }}>
            {[1, 2, 3, 4, 5].map((val) => (
              <span key={val} onClick={() => handleRate(bookId, val)} style={{ cursor: "pointer", color: val <= (ratings[bookId] || 0) ? "gold" : "#ccc", fontSize: "16px" }}>★</span>
            ))}
          </div>
        )}

        {isLoggedIn && (
          <div style={styles.commentContainer}>
            <input type="text" placeholder="تعليق..." value={commentInput[bookId] || ""} onChange={(e) => setCommentInput({ ...commentInput, [bookId]: e.target.value })} style={styles.miniInput} />
            <button onClick={() => handleAddComment(bookId)} style={styles.miniBtn}><i className="fas fa-paper-plane"></i></button>
          </div>
        )}

        {isLoggedIn && userRole === "user" && (
          favorites.some((f) => f.id === bookId) ? (
            <button style={styles.deleteButton} onClick={() => removeFromFavorites(bookId)}>حذف من المفضلة</button>
          ) : (
            <button style={styles.favButton} onClick={() => addToFavorites(book)}>إضافة للمفضلة</button>
          )
        )}
      </div>
    </div>
  );
};

// ================= التنسيقات =================
const styles = {
  page: { 
    direction: "rtl", 
    minHeight: "100vh", 
    backgroundSize: "cover", 
    backgroundPosition: "center", 
    backgroundAttachment: "fixed",
    display: "flex",
    flexDirection: "column"
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 20px",
    background: "rgba(255, 255, 255, 0.95)",
    boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
    position: "sticky",
    top: 0,
    zIndex: 1000,
    flexWrap: "wrap",
    gap: "10px"
  },
  navRight: { display: "flex", alignItems: "center", gap: "15px", flexWrap: "wrap" },
  navLinks: { display: "flex", gap: "5px", flexWrap: "wrap" },
  navLinkStyle: ({ isActive }) => ({
    textDecoration: "none", 
    padding: "6px 10px", 
    borderRadius: "8px", 
    fontWeight: "bold",
    backgroundColor: isActive ? "#4a5d23" : "transparent", 
    color: isActive ? "white" : "#4a5d23",
    fontSize: "14px", 
    transition: "0.3s",
    display: "flex",
    alignItems: "center",
    gap: "5px"
  }),
  loginBtn: { background: "#829361", color: "white", border: "none", padding: "8px 16px", borderRadius: "6px", cursor: "pointer", fontSize: "14px", display: "flex", alignItems: "center", gap: "5px" },
  searchContainer: { maxWidth: "600px", margin: "30px auto", padding: "0 15px", width: "100%" },
  searchWrapper: { position: "relative", display: "flex", alignItems: "center", background: "white", borderRadius: "30px", boxShadow: "0 4px 15px rgba(0,0,0,0.1)", padding: "5px 15px" },searchIcon: { color: "#8ba852", fontSize: "16px" },
  loadingIcon: { color: "#8ba852", position: "absolute", left: "15px" },
  input: { flex: 1, padding: "10px 12px", border: "none", outline: "none", fontSize: "15px", background: "transparent", textAlign: "right" },
  resultsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "20px", padding: "20px", maxWidth: "1200px", margin: "0 auto", width: "100%" },
  card: { background: "white", borderRadius: "12px", overflow: "hidden", boxShadow: "0 5px 15px rgba(0,0,0,0.1)", display: "flex", flexDirection: "column", height: "100%" },
  imageContainer: { height: "200px", display: "flex", justifyContent: "center", alignItems: "center", background: "#f9f9f9", padding: "10px" },
  bookImage: { maxHeight: "100%", maxWidth: "100%", objectFit: "contain" },
  cardInfo: { background: "#4a5d23", color: "white", padding: "12px", flexGrow: 1 },
  bookTitle: { margin: "0", fontSize: "14px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  authorText: { fontSize: "11px", opacity: 0.9, margin: "5px 0" },
  emptyContainer: { gridColumn: "1 / -1", textAlign: "center", padding: "50px 20px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "15px" },
  emptyMsg: { color: "#4a5d23", textAlign: "center", width: "100%", marginTop: "20px", fontWeight: "bold" },
  loginPage: { display: "flex", justifyContent: "center", alignItems: "center", flexGrow: 1, padding: "20px" },
  loginBox: { width: "100%", maxWidth: "360px", background: "rgba(255, 255, 255, 0.97)", padding: "30px", borderRadius: "15px", boxShadow: "0 10px 30px rgba(0,0,0,0.2)", display: "flex", flexDirection: "column", gap: "15px", backdropFilter: "blur(5px)" },
  loginTitle: { textAlign: "center", color: "#4a5d23", marginBottom: "10px", fontSize: "22px" },
  inputIconGroup: { position: "relative", display: "flex", alignItems: "center", width: "100%" },
  fieldIcon: { position: "absolute", right: "12px", color: "#7e8d61", zIndex: 5 },
  loginInputIcon: { padding: "12px 40px 12px 10px", borderRadius: "8px", border: "1px solid #ddd", width: "100%", backgroundColor: "#ffffff", fontSize: "14px", outline: "none", color: "#333" },
  loginInput: { padding: "12px", borderRadius: "8px", border: "1px solid #ddd", width: "100%", backgroundColor: "#ffffff", fontSize: "14px", cursor: "pointer", outline: "none" },
  loginSubmit: { background: "#4a5d23", color: "white", border: "none", padding: "12px", borderRadius: "8px", cursor: "pointer", fontWeight: "bold", fontSize: "16px", marginTop: "10px", transition: "0.3s" },
  profileContainer: { display: "flex", flexDirection: "column", alignItems: "center", padding: "40px 10px" },
  profileHeader: { background: "rgba(255, 255, 255, 0.95)", padding: "25px", borderRadius: "20px", textAlign: "center", boxShadow: "0 5px 15px rgba(0,0,0,0.1)", width: "100%", maxWidth: "400px" },
  avatarCircle: { width: "100px", height: "100px", borderRadius: "50%", border: "3px solid #4a5d23", margin: "0 auto 15px", overflow: "hidden", display: "flex", justifyContent: "center", alignItems: "center", background: "white" },
  profileImage: { width: "100%", height: "100%", objectFit: "cover" },
  uploadBtn: { background: "#4a5d23", color: "white", padding: "8px 15px", borderRadius: "20px", cursor: "pointer", fontSize: "12px", display: "inline-block", marginBottom: "10px" },
  profileList: { marginTop: "20px", display: "flex", flexDirection: "column", gap: "12px", width: "100%", maxWidth: "400px" },
  profileItem: { display: "flex", justifyContent: "space-between", borderRadius: "10px", overflow: "hidden", height: "50px", color: "white", alignItems: "stretch" },
  itemContent: { flex: 1, display: "flex", alignItems: "center", paddingRight: "15px", fontWeight: "bold" },itemIconBox: { width: "50px", background: "rgba(0,0,0,0.1)", display: "flex", justifyContent: "center", alignItems: "center" },
  pageTitle: { color: "#4a5d23", textAlign: "center", marginBottom: "20px", textShadow: "1px 1px 2px white" },
  adminForm: { background: "rgba(255,255,255,0.9)", padding: "20px", borderRadius: "12px", marginBottom: "20px", width: "100%" },
  adminInput: { padding: "10px", borderRadius: "5px", border: "1px solid #ddd", flex: 1, outline: "none" },
  addBtn: { background: "#4a5d23", color: "white", border: "none", padding: "10px 20px", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" },
  favButton: { width: "100%", marginTop: "10px", background: "#9ab16d", color: "white", border: "none", padding: "8px", borderRadius: "5px", cursor: "pointer" },
  deleteButton: { width: "100%", marginTop: "10px", background: "#e74c3c", color: "white", border: "none", padding: "8px", borderRadius: "5px", cursor: "pointer" },
  commentContainer: { display: "flex", background: "white", borderRadius: "4px", overflow: "hidden", marginTop: "10px" },
  miniInput: { flex: 1, border: "none", padding: "5px", fontSize: "11px", outline: "none", color: "#333" },
  miniBtn: { background: "#333", color: "white", border: "none", padding: "5px 10px", cursor: "pointer" },
  adminControls: { position: "absolute", top: "5px", right: "5px", display: "flex", gap: "5px", zIndex: 10 },
  editBtn: { background: "#f1c40f", color: "black", border: "none", borderRadius: "50%", width: "30px", height: "30px", cursor: "pointer" },
  delBtn: { background: "#e74c3c", color: "white", border: "none", borderRadius: "50%", width: "30px", height: "30px", cursor: "pointer" }
};

export default function App() {
  return (
    <Router>
      <MainApp />
    </Router>
  );
}