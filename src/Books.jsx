import React, { useState, useEffect } from 'react';
import { useFavorites } from './FavoritesContext';

// --- روايات وأدب عربي ---

import img1 from './assets/AA.png';
import img2 from './assets/BB.png';
import img3 from './assets/CC.png';
import img4 from './assets/DD.png';
import img5 from './assets/EE.png';
import img6 from './assets/FF.png';
import img7 from './assets/GG.png';
import img8 from './assets/HH.png';
import img9 from './assets/KK.png';
import img10 from './assets/NN.png';
import img11 from './assets/LL.png';
import img12 from './assets/pp.png';
import img13 from './assets/YY.png';
import img14 from './assets/XX.png';
import img15 from './assets/AB.png';
import img16 from './assets/AC.png';
import img17 from './assets/AS.png';
import img18 from './assets/AD.png';
import img19 from './assets/AF.png';
import img20 from './assets/AG.png';
import img21 from './assets/AK.png';
import img22 from './assets/AH.png';
import img23 from './assets/AJ.png';
import img24 from './assets/AZ.png';
import img25 from './assets/AX.png';
import img26 from './assets/AV.png';
import img27 from './assets/AN.png';
import img28 from './assets/AM.png';
import img29 from './assets/AT.png';
import img30 from './assets/AR.png';
import img31 from './assets/AO.png';
import img32 from './assets/AU.png';
import img33 from './assets/AI.png';
import img34 from './assets/FG.png';
import img35 from './assets/SD.png';
import img36 from './assets/HJ.png';

const allBooks = [
  { id: 1,  title: "العقد الاجتماعي",              author: "روسو",                          publisher: "دار الرافدين",              category: "سياسة",           img: img1  },
  { id: 2,  title: "لأنك الله",                    author: "علي الفيفي",                    publisher: "دار الحضارة",               category: "ديني",             img: img2  },
  { id: 3,  title: "في قلبي أنثى عبرية",           author: "خولة حمدي",                     publisher: "كيان",                      category: "رواية",            img: img3  },
  { id: 4,  title: "عزازيل",                       author: "يوسف زيدان",                    publisher: "دار الشروق",                category: "رواية تاريخية",    img: img4  },
  { id: 5,  title: "الأمير الصغير",                author: "أنطوان دي سانت أكزوبيري",       publisher: "دار المعارف",               category: "روايات عالمية",    img: img5  },
  { id: 6,  title: "البؤساء",                      author: "فيكتور هوجو",                   publisher: "دار العلم",                 category: "كلاسيك",           img: img6  },
  { id: 7,  title: "الخيميائي",                    author: "باولو كويلو",                   publisher: "شركة المطبوعات",            category: "رواية",            img: img7  },
  { id: 8,  title: "1984",                         author: "جورج أورويل",                   publisher: "المركز الثقافي",            category: "أدب سياسي",        img: img8  },
  { id: 9,  title: "ساق البامبو",                  author: "سعود السنعوسي",                 publisher: "الدار العربية",             category: "رواية",            img: img9  },
  { id: 10, title: "الجريمة والعقاب",              author: "دوستويفسكي",                    publisher: "دار التنوير",               category: "كلاسيك",           img: img10 },
  { id: 11, title: "مئة عام من العزلة",            author: "ماركيز",                        publisher: "دار المدى",                 category: "واقعية سحرية",     img: img11 },
  { id: 12, title: "عالم صوفي",                    author: "جوستاين غاردر",                 publisher: "دار المنى",                 category: "فلسفة",            img: img12 },
  { id: 13, title: "مقدمة ابن خلدون",             author: "ابن خلدون",                     publisher: "دار القلم",                 category: "تاريخ",            img: img13 },
  { id: 14, title: "أرض زيكولا",                  author: "عمرو عبد الحميد",               publisher: "عصير الكتب",               category: "فانتازيا",         img: img14 },
  { id: 15, title: "الأسود يليق بك",              author: "أحلام مستغانمي",                publisher: "نوفل",                      category: "رواية",            img: img15 },
  { id: 16, title: "ثلاثية غرناطة",               author: "رضوى عاشور",                    publisher: "دار الشروق",                category: "رواية تاريخية",    img: img16 },
  { id: 17, title: "مدن الملح",                   author: "عبد الرحمن منيف",               publisher: "المؤسسة العربية",           category: "رواية",            img: img17 },
  { id: 18, title: "لا تحزن",                     author: "عائض القرني",                   publisher: "مكتبة العبيكان",            category: "تطوير ذات",        img: img18 },
  { id: 19, title: "الفيل الأزرق",                author: "أحمد مراد",                     publisher: "دار الشروق",                category: "غموض",             img: img19 },
  { id: 20, title: "الأب الغني والأب الفقير",     author: "روبرت كيوساكي",                 publisher: "جرير",                      category: "مال وأعمال",       img: img20 },
  { id: 21, title: "الذكاء العاطفي",              author: "دانييل جولمان",                 publisher: "عالم المعرفة",              category: "علم نفس",          img: img21 },
  { id: 22, title: "أنتيخريستوس",                 author: "أحمد خالد مصطفى",              publisher: "عصير الكتب",               category: "رواية",            img: img22 },
  { id: 23, title: "هيبتا",                       author: "محمد صادق",                     publisher: "الرواق",                    category: "رواية",            img: img23 },
  { id: 24, title: "يوتوبيا",                     author: "أحمد خالد توفيق",              publisher: "دار ميريت",                 category: "رواية",            img: img24 },
  { id: 25, title: "موسم الهجرة إلى الشمال",      author: "الطيب صالح",                    publisher: "دار العودة",                category: "أدب",              img: img25 },
  { id: 26, title: "ذاكرة الجسد",                 author: "أحلام مستغانمي",                publisher: "دار الآداب",                category: "رواية",            img: img26 },
  { id: 27, title: "ألف ليلة وليلة",              author: "غير معروف",                     publisher: "دار المعارف",               category: "أساطير",           img: img27 },
  { id: 28, title: "أولاد حارتنا",                author: "نجيب محفوظ",                    publisher: "دار الشروق",                category: "رواية",            img: img28 },
  { id: 29, title: "تفسير الجلالين",              author: "الجلالين",                      publisher: "دار ابن كثير",              category: "دين",              img: img29 },
  { id: 30, title: "تاريخ موجز للزمان",           author: "ستيفن هوكينج",                  publisher: "دار جرير",                  category: "علوم",             img: img30 },
  { id: 31, title: "The Great Gatsby",             author: "F. Scott Fitzgerald",           publisher: "Scribner",                  category: "Classic",          img: img31 },
  { id: 32, title: "The 48 Laws of Power",         author: "Robert Greene",                 publisher: "Penguin Books",             category: "Psychology",       img: img32 },
  { id: 33, title: "إحياء علوم الدين",            author: "الغزالي",                       publisher: "دار المنهاج",               category: "دين",              img: img33 },
  { id: 34, title: "الإنسان يبحث عن معنى",        author: "فيكتور فرانكل",                 publisher: "دار القلم",                 category: "علم نفس",          img: img34 },
  { id: 35, title: "نقد العقل العربي",             author: "محمد عابد الجابري",             publisher: "مركز دراسات",               category: "فكر",              img: img35 },
  { id: 36, title: "Brave New World",              author: "Aldous Huxley",                 publisher: "Chatto & Windus",           category: "Dystopian",        img: img36 },
];

function Books() {
  const [searchTerm, setSearchTerm] = useState('');
  const [books, setBooks] = useState(allBooks);

  // ✅ استخدام FavoritesContext بدل local state - حتى تنحفظ المفضلة عبر الصفحات
  const { favorites, addFavorite, removeFavorite } = useFavorites();

  useEffect(() => {
    const delay = setTimeout(() => {
      const query = searchTerm.trim().toLowerCase();

      if (query === '') {
        setBooks(allBooks);
        return;
      }

      const filteredBooks = allBooks.filter((book) => {
        const text = `${book.title} ${book.author} ${book.publisher} ${book.category}`
          .toLowerCase()
          .normalize("NFD");
        return text.includes(query.normalize("NFD"));
      });

      if (filteredBooks.length === 0) {
        const suggestedBooks = allBooks.filter((book) =>
          book.category.toLowerCase().includes(query) ||
          book.author.toLowerCase().includes(query)
        );

        if (suggestedBooks.length === 0) {
          const randomBooks = [...allBooks].sort(() => 0.5 - Math.random()).slice(0, 8);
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
    <>
      {/* Search Section */}
      <div style={styles.searchSection}>
        <div style={styles.searchBarContainer}>
          <div style={styles.searchIconInside}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="11" cy="11" r="7" stroke="#F5DEB3" strokeWidth="2.5" />
              <path d="M20 20L16 16" stroke="#F5DEB3" strokeWidth="2.5" strokeLinecap="round" />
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

      {/* رسائل البحث */}
      {books.length === 0 && searchTerm.trim() !== '' && (
        <div style={styles.noResults}>
          عذراً، لم نجد الكتاب 😥
          <br />
          جرّب البحث بطريقة أخرى
        </div>
      )}

      {books.length > 0 &&
        searchTerm.trim() !== '' &&
        !books.some(book => book.title.toLowerCase().includes(searchTerm.toLowerCase())) && (
          <div style={styles.suggestionText}>
            لم نجد نتيجة مطابقة، هذه كتب مشابهة قد تعجبك ✨
          </div>
        )}

      {/* Books Grid */}
      <div style={styles.booksGrid}>
        {books.map((book) => {
          // ✅ التحقق من المفضلة عبر Context
          const isFavorite = favorites.some((fav) => fav.id === book.id);

          return (
            <div key={book.id} style={styles.bookCard}>
              {/* صورة الكتاب */}
              <div style={{ ...styles.bookCover, backgroundImage: `url(${book.img})` }} />

              {/* معلومات الكتاب */}
              <div style={styles.bookInfo}>
                <div style={styles.dataField}>
                  <span style={styles.label}>اسم الكتاب:</span>
                  <h4 style={styles.bookTitle}>{book.title}</h4>
                </div>
                <div style={styles.dataField}>
                  <span style={styles.label}>الكاتب:</span>
                  <p style={styles.bookDetail}>{book.author}</p>
                </div>
                <div style={styles.dataField}>
                  <span style={styles.label}>دار النشر:</span>
                  <p style={styles.bookDetail}>{book.publisher}</p>
                </div>
                <div style={styles.dataField}>
                  <span style={styles.label}>التصنيف:</span>
                  <p style={styles.bookDetail}>{book.category}</p>
                </div>

                {/* ✅ زر المفضلة متصل بـ Context */}
                <button
                  style={{
                    ...styles.favoriteBtn,
                    backgroundColor: isFavorite ? '#ffd700' : 'rgba(255,253,245,0.8)',
                  }}
                  onClick={() => {
                    if (isFavorite) {
                      removeFavorite(book.id);
                    } else {
                      addFavorite(book);
                    }
                  }}
                >
                  <span style={styles.favIcon}>{isFavorite ? '♥️' : '♡'}</span>
                  <span style={styles.favText}>{isFavorite ? 'تمت الإضافة' : 'إضافة إلى المفضلة'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

const styles = {
  navbar: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '10px 20px', backgroundColor: 'white', borderBottom: '1px solid #ddd',
  },
  navRight: { display: 'flex', alignItems: 'center', gap: '30px' },
  logoText: { fontSize: '24px', fontWeight: 'bold', color: '#3d4a35' },
  navLinks: { display: 'flex', gap: '15px', fontSize: '20px', color: '#333', cursor: 'pointer' },
  navLeft: { display: 'flex', gap: '10px' },
  loginBtn: { backgroundColor: '#505d25', color: 'white', border: 'none', padding: '8px 15px', cursor: 'pointer' },
  searchIconBtn: { backgroundColor: '#505d25', color: 'white', border: 'none', padding: '8px 15px', cursor: 'pointer' },
  pageTitle: {
    color: 'white', fontSize: '40px', fontWeight: 'bold', textAlign: 'center',
    marginTop: '80px', backgroundColor: 'rgba(0,0,0,0.4)', padding: '30px',
    borderRadius: '20px', width: 'fit-content', marginInline: 'auto',
  },
  searchSection: { display: 'flex', justifyContent: 'center', padding: '30px 0', width: '100%' },
  searchBarContainer: {
    width: '90%', maxWidth: '1200px', backgroundColor: '#505d25',
    borderRadius: '50px', display: 'flex', alignItems: 'center',
    padding: '8px 20px', flexDirection: 'row',
    boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
    border: '1px solid rgba(245, 222, 179, 0.2)',
  },
  searchInput: {
    flex: 1, border: 'none', outline: 'none', background: 'transparent',
    fontSize: '25px', color: '#F5DEB3', textAlign: 'right',
    padding: '10px 15px', fontFamily: 'Arial, sans-serif',
  },
  searchIconInside: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', padding: '5px',
    filter: 'drop-shadow(0 0 5px rgba(245, 222, 179, 0.8))', marginLeft: '5px',
  },
  booksGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(4,1fr)',
    gap: '30px', padding: '40px 8%', justifyContent: 'center',
  },
  bookCard: {
    backgroundColor: '#505d25', overflow: 'hidden', display: 'flex',
    flexDirection: 'column', width: '100%', maxWidth: '250px',
    margin: '0 auto', borderRadius: '5px',
    boxShadow: '0 10px 20px rgba(0,0,0,0.05)',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  },
  bookCover: {
    width: '100%', height: '250px', backgroundSize: 'cover',
    backgroundPosition: 'center', backgroundRepeat: 'no-repeat', backgroundColor: '#f5f5f5',
  },
  bookInfo: { padding: '10px', color: 'white', textAlign: 'right' },
  bookTitle: { margin: '5px 0', fontSize: '20px', fontWeight: 'bold' },
  bookDetail: { margin: '2px 0', fontSize: '17px', opacity: '0.8', display: 'block' },
  favoriteBtn: {
    color: '#F5DEB3', marginTop: '15px', marginBottom: '15px', width: '97%',
    alignSelf: 'center', padding: '8px 15px', border: 'none', borderRadius: '30px',
    cursor: 'pointer', display: 'flex', flexDirection: 'row-reverse',
    alignItems: 'center', justifyContent: 'space-between',
    boxShadow: '0 4px 10px', transition: 'all 0.3s ease',
    backdropFilter: 'blur(5px)', WebkitBackdropFilter: 'blur(5px)',
  },
  favIcon: { fontSize: '30px', color: '#3d4a35' },
  favText: { fontSize: '20px', fontWeight: 'bold', color: '#3d4a35', marginRight: '20px', textAlign: 'right' },
  dataField: { display: 'flex', justifyContent: 'flex-start', alignItems: 'center', marginBottom: '5px' },
  label: { fontSize: '18px', fontWeight: 'bold', color: 'white', marginLeft: '10px', whiteSpace: 'nowrap' },
  noResults: {
    color: 'white', fontSize: '22px', fontWeight: 'bold', textAlign: 'center',
    width: '100%', padding: '40px', backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: '20px',
  },
  suggestionText: {
    color: 'white', fontSize: '24px', fontWeight: 'bold', textAlign: 'center',
    marginTop: '20px', backgroundColor: 'rgba(0,0,0,0.4)', padding: '15px',
    borderRadius: '15px', width: 'fit-content', marginInline: 'auto',
  },
  navItem: { padding: '8px 15px', borderRadius: '10px', transition: '0.3s' },
  activeNavItem: { backgroundColor: '#505d25', color: 'white' },
};

export default Books;