
import React, { useState, useEffect } from 'react';
import backgroundImage from './assets/bng.png';

const allBooks = [
 
  {
    id: 1,
    title: "مقدمة ابن خلدون",
    author: "ابن خلدون",
    publisher: "دار القلم",
    category: "تاريخ",
    img: "https://picsum.photos/seed/book1/300/400"
  },
  {
    id: 2,
    title: "ليالي تركستان",
    author: "نجيب الكيلاني",
    publisher: "مؤسسة الرسالة",
    category: "رواية تاريخية",
    img: "https://picsum.photos/seed/book2/300/400"
  },
  {
    id: 3,
    title: "أرض زيكولا",
    author: "عمرو عبد الحميد",
    publisher: "عصير الكتب",
    category: "فانتازيا",
    img: "https://picsum.photos/seed/book3/300/400"
  },
  {
    id: 4,
    title: "قواعد العشق الأربعون",
    author: "إليف شافاق",
    publisher: "دار الآداب",
    category: "رواية",
    img: "https://picsum.photos/seed/book4/300/400"
  },
  {
    id: 5,
    title: "عزازيل",
    author: "يوسف زيدان",
    publisher: "دار الشروق",
    category: "رواية تاريخية",
    img: "https://picsum.photos/seed/book5/300/400"
  },
  {
    id: 6,
    title: "الطنطورية",
    author: "رضوى عاشور",
    publisher: "دار الشروق",
    category: "رواية",
    img: "https://picsum.photos/seed/book6/300/400"
  },
  {
    id: 7,
    title: "الأسود يليق بك",
    author: "أحلام مستغانمي",
    publisher: "نوفل",
    category: "رواية",
    img: "https://picsum.photos/seed/book7/300/400"
  },
  {
    id: 8,
    title: "ثلاثية غرناطة",
    author: "رضوى عاشور",
    publisher: "دار الشروق",
    category: "رواية تاريخية",
    img: "https://picsum.photos/seed/book8/300/400"
  },
  {
    id: 9,
    title: "الفيل الأزرق",
    author: "أحمد مراد",
    publisher: "دار الشروق",
    category: "غموض",
    img: "https://picsum.photos/seed/book9/300/400"
  },
  {
    id: 10,
    title: "مدن الملح",
    author: "عبد الرحمن منيف",
    publisher: "المؤسسة العربية",
    category: "رواية",
    img: "https://picsum.photos/seed/book10/300/400"
  },

  // --- أدب عالمي ---
  {
    id: 11,
    title: "الخيميائي",
    author: "باولو كويلو",
    publisher: "شركة المطبوعات",
    category: "رواية",
    img: "https://picsum.photos/seed/book11/300/400"
  },
  {
    id: 12,
    title: "1984",
    author: "جورج أورويل",
    publisher: "المركز الثقافي",
    category: "أدب سياسي",
    img: "https://picsum.photos/seed/book12/300/400"
  },
  {
    id: 13,
    title: "الجريمة والعقاب",
    author: "دوستويفسكي",
    publisher: "دار التنوير",
    category: "كلاسيك",
    img: "https://picsum.photos/seed/book13/300/400"
  },
  {
    id: 14,
    title: "مئة عام من العزلة",
    author: "ماركيز",
    publisher: "دار المدى",
    category: "واقعية سحرية",
    img: "https://picsum.photos/seed/book14/300/400"
  },
  {
    id: 15,
    title: "البؤساء",
    author: "فيكتور هوجو",
    publisher: "دار العلم",
    category: "كلاسيك",
    img: "https://picsum.photos/seed/book15/300/400"
  },

  // --- تطوير ذات ---
  {
    id: 16,
    title: "لا تحزن",
    author: "عائض القرني",
    publisher: "مكتبة العبيكان",
    category: "تطوير ذات",
    img: "https://picsum.photos/seed/book16/300/400"
  },
  {
    id: 17,
    title: "قوة العادة",
    author: "تشارلز دوهيج",
    publisher: "جرير",
    category: "علم نفس",
    img: "https://picsum.photos/seed/book17/300/400"
  },
  {
    id: 18,
    title: "فن اللامبالاة",
    author: "مارك مانسون",
    publisher: "دار التنوير",
    category: "تطوير ذات",
    img: "https://picsum.photos/seed/book18/300/400"
  },
  {
    id: 19,
    title: "الأب الغني والأب الفقير",
    author: "روبرت كيوساكي",
    publisher: "جرير",
    category: "مال وأعمال",
    img: "https://picsum.photos/seed/book19/300/400"
  },
  {
    id: 20,
    title: "الذكاء العاطفي",
    author: "دانييل جولمان",
    publisher: "عالم المعرفة",
    category: "علم نفس",
    img: "https://picsum.photos/seed/book20/300/400"
  },{


  id: 21,
  title: "في قلبي أنثى عبرية",
  author: "خولة حمدي",
  publisher: "كيان",
  category: "رواية",
  img: "https://picsum.photos/seed/book21/300/400"
},
{
  id: 22,
  title: "أنتيخريستوس",
  author: "أحمد خالد مصطفى",
  publisher: "عصير الكتب",
  category: "رواية",
  img: "https://picsum.photos/seed/book22/300/400"
},
{
  id: 23,
  title: "لأنك الله",
  author: "علي الفيفي",
  publisher: "دار الحضارة",
  category: "ديني",
  img: "https://picsum.photos/seed/book23/300/400"
},
{
  id: 24,
  title: "هيبتا",
  author: "محمد صادق",
  publisher: "الرواق",
  category: "رواية",
  img: "https://picsum.photos/seed/book24/300/400"
},
{
  id: 25,
  title: "ساق البامبو",
  author: "سعود السنعوسي",
  publisher: "الدار العربية",
  category: "رواية",
  img: "https://picsum.photos/seed/book25/300/400"
},
{
  id: 26,
  title: "يوتوبيا",
  author: "أحمد خالد توفيق",
  publisher: "دار ميريت",
  category: "رواية",
  img: "https://picsum.photos/seed/book26/300/400"
},
{
  id: 27,
  title: "موسم الهجرة إلى الشمال",
  author: "الطيب صالح",
  publisher: "دار العودة",
  category: "أدب",
  img: "https://picsum.photos/seed/book27/300/400"
},
{
  id: 28,
  title: "ذاكرة الجسد",
  author: "أحلام مستغانمي",
  publisher: "دار الآداب",
  category: "رواية",
  img: "https://picsum.photos/seed/book28/300/400"
},
{
  id: 29,
  title: "الخوف من الحرية",
  author: "إريك فروم",
  publisher: "دار الكلمة",
  category: "علم نفس",
  img: "https://picsum.photos/seed/book29/300/400"
},
{
  id: 30,
  title: "تاريخ موجز للزمان",
  author: "ستيفن هوكينج",
  publisher: "دار جرير",
  category: "علوم",
  img: "https://picsum.photos/seed/book30/300/400"
},
{
  id: 31,
  title: "العقد الاجتماعي",
  author: "روسو",
  publisher: "دار الرافدين",
  category: "سياسة",
  img: "https://picsum.photos/seed/book31/300/400"
},
{
  id: 32,
  title: "الاستشراق",
  author: "إدوارد سعيد",
  publisher: "دار الرؤية",
  category: "فكر",
  img: "https://picsum.photos/seed/book32/300/400"
},
{
  id: 33,
  title: "الإنسان يبحث عن معنى",
  author: "فيكتور فرانكل",
  publisher: "دار القلم",
  category: "علم نفس",
  img: "https://picsum.photos/seed/book33/300/400"
},
{
  id: 34,
  title: "عالم صوفي",
  author: "جوستاين غاردر",
  publisher: "دار المنى",
  category: "فلسفة",
  img: "https://picsum.photos/seed/book34/300/400"
},
{
  id: 35,
  title: "ألف ليلة وليلة",
  author: "غير معروف",
  publisher: "دار المعارف",
  category: "أساطير",
  img: "https://picsum.photos/seed/book35/300/400"
},
{
  id: 36,
  title: "نقد العقل العربي",
  author: "محمد عابد الجابري",
  publisher: "مركز دراسات",
  category: "فكر",
  img: "https://picsum.photos/seed/book36/300/400"
},
{
  id: 37,
  title: "إحياء علوم الدين",
  author: "الغزالي",
  publisher: "دار المنهاج",
  category: "دين",
  img: "https://picsum.photos/seed/book37/300/400"
},
{
  id: 38,
  title: "الأجنحة المتكسرة",
  author: "جبران خليل جبران",
  publisher: "دار الجيل",
  category: "أدب",
  img: "https://picsum.photos/seed/book38/300/400"
},
{
  id: 39,
  title: "أولاد حارتنا",
  author: "نجيب محفوظ",
  publisher: "دار الشروق",
  category: "رواية",
  img: "https://picsum.photos/seed/book39/300/400"
},
{
  id: 40,
  title: "تفسير الجلالين",
  author: "الجلالين",
  publisher: "دار ابن كثير",
  category: "دين",
  img: "https://picsum.photos/seed/book40/300/400"
},
// أضف هذه الكتب بعد آخر كتاب داخل allBooks

{
  id: 41,
  title: "The Great Gatsby",
  author: "F. Scott Fitzgerald",
  publisher: "Scribner",
  category: "Classic",
  img: "https://picsum.photos/seed/book41/300/400"
},
{
  id: 42,
  title: "To Kill a Mockingbird",
  author: "Harper Lee",
  publisher: "J.B. Lippincott & Co.",
  category: "Classic",
  img: "https://picsum.photos/seed/book42/300/400"
},
{
  id: 43,
  title: "Pride and Prejudice",
  author: "Jane Austen",
  publisher: "T. Egerton",
  category: "Romance",
  img: "https://picsum.photos/seed/book43/300/400"
},
{
  id: 44,
  title: "Harry Potter and the Sorcerer's Stone",
  author: "J.K. Rowling",
  publisher: "Bloomsbury",
  category: "Fantasy",
  img: "https://picsum.photos/seed/book44/300/400"
},
{
  id: 45,
  title: "The Hobbit",
  author: "J.R.R. Tolkien",
  publisher: "Allen & Unwin",
  category: "Fantasy",
  img: "https://picsum.photos/seed/book45/300/400"
},
{
  id: 46,
  title: "The Catcher in the Rye",
  author: "J.D. Salinger",
  publisher: "Little, Brown and Company",
  category: "Fiction",
  img: "https://picsum.photos/seed/book46/300/400"
},
{
  id: 47,
  title: "Brave New World",
  author: "Aldous Huxley",
  publisher: "Chatto & Windus",
  category: "Dystopian",
  img: "https://picsum.photos/seed/book47/300/400"
},
{
  id: 48,
  title: "The Da Vinci Code",
  author: "Dan Brown",
  publisher: "Doubleday",
  category: "Thriller",
  img: "https://picsum.photos/seed/book48/300/400"
},
{
  id: 49,
  title: "Atomic Habits",
  author: "James Clear",
  publisher: "Avery",
  category: "Self Help",
  img: "https://picsum.photos/seed/book49/300/400"
},
{
  id: 50,
  title: "The Psychology of Money",
  author: "Morgan Housel",
  publisher: "Harriman House",
  category: "Finance",
  img: "https://picsum.photos/seed/book50/300/400"
},
{
  id: 51,
  title: "Rich Dad Poor Dad",
  author: "Robert Kiyosaki",
  publisher: "Plata Publishing",
  category: "Finance",
  img: "https://picsum.photos/seed/book51/300/400"
},
{
  id: 52,
  title: "Think and Grow Rich",
  author: "Napoleon Hill",
  publisher: "The Ralston Society",
  category: "Self Help",
  img: "https://picsum.photos/seed/book52/300/400"
},
{
  id: 53,
  title: "The Alchemist",
  author: "Paulo Coelho",
  publisher: "HarperOne",
  category: "Fiction",
  img: "https://picsum.photos/seed/book53/300/400"
},
{
  id: 54,
  title: "Sapiens",
  author: "Yuval Noah Harari",
  publisher: "Harvill Secker",
  category: "History",
  img: "https://picsum.photos/seed/book54/300/400"
},
{
  id: 55,
  title: "The Subtle Art of Not Giving a F*ck",
  author: "Mark Manson",
  publisher: "Harper",
  category: "Self Help",
  img: "https://picsum.photos/seed/book55/300/400"
},
{
  id: 56,
  title: "The Power of Now",
  author: "Eckhart Tolle",
  publisher: "New World Library",
  category: "Spirituality",
  img: "https://picsum.photos/seed/book56/300/400"
},
{
  id: 57,
  title: "Deep Work",
  author: "Cal Newport",
  publisher: "Grand Central Publishing",
  category: "Productivity",
  img: "https://picsum.photos/seed/book57/300/400"
},
{
  id: 58,
  title: "The 48 Laws of Power",
  author: "Robert Greene",
  publisher: "Penguin Books",
  category: "Psychology",
  img: "https://picsum.photos/seed/book58/300/400"
},
{
  id: 59,
  title: "Meditations",
  author: "Marcus Aurelius",
  publisher: "Penguin Classics",
  category: "Philosophy",
  img: "https://picsum.photos/seed/book59/300/400"
},
{
  id: 60,
  title: "The Book Thief",
  author: "Markus Zusak",
  publisher: "Picador",
  category: "Drama",
  img: "https://picsum.photos/seed/book60/300/400"
},

];

function App() {
  const [searchTerm, setSearchTerm] = useState('');
const [books, setBooks] = useState(allBooks);
const [favorites, setFavorites] = useState([]);


useEffect(() => {

  const delay = setTimeout(() => {

    const query = searchTerm.trim().toLowerCase();

   
    if (query === '') {
      setBooks(allBooks);
      return;
    }
  
    const filteredBooks = allBooks.filter((book) => {

      const text = `
        ${book.title}
        ${book.author}
        ${book.publisher}
        ${book.category}
      `
        .toLowerCase()
        .normalize("NFD");

      return text.includes(
        query.normalize("NFD")
      );
    });

    
    if (filteredBooks.length === 0) {

    
      const suggestedBooks = allBooks.filter((book) => {

        return (
          book.category.toLowerCase().includes(query) ||
          book.author.toLowerCase().includes(query)
        );

      });

      if (suggestedBooks.length === 0) {

        const randomBooks = [...allBooks]
          .sort(() => 0.5 - Math.random())
          .slice(0, 8);

        setBooks(randomBooks);

      } else {

        setBooks(suggestedBooks);

      }

    } else {

      setBooks(filteredBooks);

    }

  }, 300);

  return () => clearTimeout(delay);

}, [searchTerm]);

 return (
  <div style={styles.container}>

    {/* Navbar */}
    <nav style={styles.navbar}>
      <div style={styles.navRight}>
        <span style={styles.logoText}>إحياء</span>

        <div style={styles.navLinks}>
          <span>الصفحة الرئيسية</span>
          <span>الكتب</span>
          <span>الفعاليات</span>
          <span>دور النشر</span>
          <span>خريطة المعرض</span>
        </div>
      </div>

      <div style={styles.navLeft}>
        <button style={styles.loginBtn}>
          تسجيل الدخول
        </button>

        <button style={styles.searchIconBtn}>
          🔍 بحث
        </button>
      </div>
    </nav>

<div style={styles.searchSection}>
  <div style={styles.searchBarContainer}>
    
    <div style={styles.searchIconInside}>
      <svg 
        width="26" 
        height="26" 
        viewBox="0 0 24 24" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle 
          cx="11" 
          cy="11" 
          r="7" 
          stroke="#F5DEB3" 
          strokeWidth="2.5"
        />
        <path 
          d="M20 20L16 16" 
          stroke="#F5DEB3" 
          strokeWidth="2.5" 
          strokeLinecap="round"
        />
      </svg>
    </div>

   
    <input
      type="text"
      placeholder="ابحث عن كتاب، دار نشر، أو مؤلف..."
      style={styles.searchInput}
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
    />

  </div>
</div>   

   {books.length === 0 && searchTerm.trim() !== '' && (
  <div style={styles.noResults}>
    عذراً، لم نجد الكتاب 😥
    <br />
    جرّب البحث بطريقة أخرى
  </div>
)}
{
  books.length > 0 &&
  searchTerm.trim() !== '' &&
  !books.some(book =>
    book.title.toLowerCase().includes(searchTerm.toLowerCase())
  ) && (
    <div style={styles.suggestionText}>
      لم نجد نتيجة مطابقة، هذه كتب مشابهة قد تعجبك ✨
    </div>
)}
    {/* Books Grid */}
    <div style={styles.booksGrid}>

      {books.map((book) => {

        const isFavorite = favorites.some(
          (fav) => fav.id === book.id
        );

        return (

          <div
            key={book.id}
            style={styles.bookCard}
          >

            {/* Cover */}
            <div
              style={{
                ...styles.bookCover,
                backgroundImage: `url(${book.img})`,
              }}
            ></div>

            {/* Info */}
            <div style={styles.bookInfo}>

              <div style={styles.dataField}>
                <span style={styles.label}>
                  اسم الكتاب:
                </span>

                <h4 style={styles.bookTitle}>
                  {book.title}
                </h4>
              </div>

              <div style={styles.dataField}>
                <span style={styles.label}>
                  الكاتب:
                </span>

                <p style={styles.bookDetail}>
                  {book.author}
                </p>
              </div>

              <div style={styles.dataField}>
                <span style={styles.label}>
                  دار النشر:
                </span>

                <p style={styles.bookDetail}>
                  {book.publisher}
                </p>
              </div>

              <div style={styles.dataField}>
                <span style={styles.label}>
                  التصنيف:
                </span>

                <p style={styles.bookDetail}>
                  {book.category}
                </p>
              </div>

              <button
                style={{
                  ...styles.favoriteBtn,
                  backgroundColor: isFavorite
                    ? '#ffd700'
                    : 'rgba(255,253,245,0.8)',
                }}
                onClick={() => {

                  if (isFavorite) {

                    setFavorites(
                      favorites.filter(
                        (fav) =>
                          fav.id !== book.id
                      )
                    );

                  } else {

                    setFavorites([
                      ...favorites,
                      book
                    ]);

                  }
                }}
              >

                <span style={styles.favIcon}>
                  {isFavorite ? '♥' : '♡'}
                </span>

                <span style={styles.favText}>
                  {isFavorite
                    ? 'تمت الإضافة'
                    : 'إضافة إلى المفضلة'}
                </span>

              </button>

            </div>

          </div>

        );
      })}

    </div>

  </div>
  );
}

const styles = {


suggestionText: {
  color: 'white',
  fontSize: '24px',
  fontWeight: 'bold',
  textAlign: 'center',
  marginTop: '20px',
  backgroundColor: 'rgba(0,0,0,0.4)',
  padding: '15px',
  borderRadius: '15px',
  width: 'fit-content',
  marginInline: 'auto',
},

  container: {
    direction: 'rtl',
    fontFamily: 'Arial, sans-serif',
    backgroundImage: `url(${backgroundImage})`,
    backgroundSize: '100% 100%',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed',
    backgroundRepeat: 'no-repeat',
    minHeight: '100vh',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
  },

  navbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 20px',
    backgroundColor: 'white',
    borderBottom: '1px solid #ddd',
  },

  navRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '30px',
  },

  logoText: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#3d4a35',
  },

  navLinks: {
    display: 'flex',
    gap: '15px',
    fontSize: '20px',
    color: '#333',
    cursor: 'pointer',
  },

  navLeft: {
    display: 'flex',
    gap: '10px',
  },

  loginBtn: {
    backgroundColor: '#505d25',
    color: 'white',
    border: 'none',
    padding: '8px 15px',
    cursor: 'pointer',
  },

  searchIconBtn: {
    backgroundColor: '#505d25',
    color: 'white',
    border: 'none',
    padding: '8px 15px',
    cursor: 'pointer',
  },

  searchSection: {
    display: 'flex',
    justifyContent: 'center',
    padding: '30px 0',
    width: '100%',
  },

  searchBarContainer: {
    width: '90%',
    maxWidth: '1200px',
    backgroundColor: '#505d25', 
    borderRadius: '50px',
    display: 'flex',
    alignItems: 'center',
    padding: '8px 20px',
    flexDirection: 'row', 
    boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
    border: '1px solid rgba(245, 222, 179, 0.2)',
  },

  searchInput: {
    flex: 1,
    border: 'none',
    outline: 'none',
    background: 'transparent',
    fontSize: '25px',
    color: '#F5DEB3',
    textAlign: 'right',
    padding: '10px 15px',
    fontFamily: 'Arial, sans-serif',
  },

  searchIconInside: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    padding: '5px',
    
    filter: 'drop-shadow(0 0 5px rgba(245, 222, 179, 0.8))', 
    marginLeft: '5px',
  },
  booksGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4,1fr)',
    gap: '30px',
    padding: '40px 8%',
    justifyContent: 'center',
  },

  bookCard: {
    backgroundColor: '#505d25',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    maxWidth: '250px',
    margin: '0 auto',
    borderRadius: '5px',
    boxShadow: '0 10px 20px rgba(0,0,0,0.05)',
  },

  bookCover: {
    height: '200px',
    width: '100%',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
  },

  bookInfo: {
    padding: '10px',
    color: 'white',
    textAlign: 'right',
  },

  bookTitle: {
    margin: '5px 0',
    fontSize: '20px',
    fontWeight: 'bold'
  },

  bookDetail: {
    margin: '2px 0',
    fontSize: '17px',
    opacity: '0.8',
    display: 'block'
  },

  favoriteBtn: {
    color: '#F5DEB3',
    marginTop: '15px',
    marginBottom: '15px',
    width: '97%',
    alignSelf: 'center',
    padding: '8px 15px',
    backgroundColor: 'rgba(255,253,245,0.8)',
    border: 'none',
    borderRadius: '30px',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    boxShadow: '0 4px 10px',
    transition: 'all 0.3s ease',
    backdropFilter: 'blur(5px)', 
    WebkitBackdropFilter: 'blur(5px)',

    
  },

  favIcon: {
    fontSize: '30px',
    color: '#3d4a35',
    fontWeight: 'normal',
    display: 'flex',
    alignItems: 'center',
  },

  favText: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#3d4a35',
    marginRight: '20px',
    textAlign: 'right',
  },

  dataField: {
    display: 'flex',
    justifyContent: 'flex-start',
    alignItems: 'center',
    marginBottom: '5px',
  },

  label: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: 'white',
    marginLeft: '10px',
    whiteSpace: 'nowrap',
  },
  noResults: {
  color: 'white',
  fontSize: '22px',
  fontWeight: 'bold',
  textAlign: 'center',
  width: '100%',
  padding: '40px',
  backgroundColor: 'rgba(0,0,0,0.3)',
  borderRadius: '20px',
  },
};

export default App;
