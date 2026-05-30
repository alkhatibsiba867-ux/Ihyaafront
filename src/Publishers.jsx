import React from 'react';
import bookVector from './assets/Vector.png';

const Publishers = () => {
  const publishingHouses = [
    { id: 1,  name: "دار القلم",                           info: "📅 1971 تقريبًا — 📍 دمشق، سوريا",    genre: "📘 كتب فكرية، دينية، وتراثية" },
    { id: 2,  name: "مؤسسة الرسالة",                       info: "📅 1970 تقريبًا — 📍 بيروت، لبنان",   genre: "📘 أدب، فكر، ودراسات إسلامية" },
    { id: 3,  name: "عصير الكتب",                          info: "📅 2012 — 📍 مصر",                    genre: "📘 روايات حديثة وكتب تطوير ذات" },
    { id: 4,  name: "دار الآداب",                          info: "📅 1956 — 📍 بيروت",                  genre: "📘 من أهم دور الأدب العربي الحديث" },
    { id: 5,  name: "دار الشروق",                          info: "📅 1968 — 📍 مصر",                    genre: "📘 أدب، فكر، وترجمات عالمية" },
    { id: 6,  name: "نوفل",                                info: "📅 1980s تقريبًا — 📍 لبنان",         genre: "📘 روايات معاصرة" },
    { id: 7,  name: "المؤسسة العربية للدراسات والنشر",     info: "📅 1975 تقريبًا — 📍 بيروت",         genre: "📘 أدب وترجمة" },
    { id: 8,  name: "شركة المطبوعات للنشر",                info: "📅 1963 تقريبًا — 📍 لبنان",         genre: "📘 ترجمات وروايات عالمية" },
    { id: 9,  name: "المركز الثقافي العربي",                info: "📅 1980s تقريبًا — 📍 لبنان",        genre: "📘 كلاسيكيات وأدب مترجم" },
    { id: 10, name: "دار التنوير",                          info: "📅 1980 تقريبًا — 📍 لبنان",         genre: "📘 فلسفة وفكر وأدب" },
    { id: 11, name: "دار المدى",                            info: "📅 1992 — 📍 لبنان",                  genre: "📘 أدب حديث وترجمة" },
    { id: 12, name: "دار العلم للملايين",                  info: "📅 1940 تقريبًا — 📍 لبنان",         genre: "📘 كتب تعليمية وأدبية" },
    { id: 13, name: "مكتبة العبيكان",                      info: "📅 1991 — 📍 السعودية",               genre: "📘 ديني وتطوير ذات" },
    { id: 14, name: "جرير للنشر والتوزيع",                 info: "📅 1979 — 📍 السعودية",               genre: "📘 كتب مترجمة وعالمية" },
    { id: 15, name: "عالم المعرفة",                         info: "📅 1978 — 📍 الكويت",                 genre: "📘 مشروع ثقافي للكتب المترجمة" },
    { id: 16, name: "كيان للنشر والتوزيع",                 info: "📅 2000s — 📍 مصر",                   genre: "📘 روايات عربية حديثة" },
    { id: 17, name: "دار الحضارة",                          info: "📅 1990s — 📍 السعودية",              genre: "📘 كتب دينية وتربوية" },
    { id: 18, name: "الرواق للنشر والتوزيع",               info: "📅 2000s — 📍 مصر",                   genre: "📘 روايات معاصرة" },
    { id: 19, name: "الدار العربية للعلوم ناشرون",         info: "📅 1982 — 📍 لبنان",                  genre: "📘 علوم، أدب، وترجمة" },
    { id: 20, name: "دار ميريت",                            info: "📅 1993 — 📍 مصر",                    genre: "📘 أدب حديث وجريء" },
    { id: 21, name: "دار العودة",                           info: "📅 1960 تقريبًا — 📍 لبنان",         genre: "📘 أدب عربي وترجمة" },
    { id: 22, name: "دار الكلمة",                           info: "📅 1980s تقريبًا — 📍 لبنان",        genre: "📘 فكر وأدب" },
    { id: 24, name: "Scribner",                             info: "📅 1846 — 📍 أمريكا",                 genre: "📘 روايات كلاسيكية" },
    { id: 25, name: "J.B. Lippincott & Co.",                info: "📅 1836 — 📍 أمريكا",                 genre: "📘 أدب كلاسيكي" },
    { id: 26, name: "T. Egerton",                           info: "📅 1780s تقريبًا — 📍 بريطانيا",     genre: "📘 نشر تاريخي قديم" },
    { id: 27, name: "Bloomsbury",                           info: "📅 1986 — 📍 بريطانيا",               genre: "📘 هاري بوتر وأدب حديث" },
    { id: 28, name: "Allen & Unwin",                        info: "📅 1914 — 📍 بريطانيا",               genre: "📘 تولكين وأدب كلاسيكي" },
    { id: 29, name: "Chatto & Windus",                      info: "📅 1855 — 📍 بريطانيا",               genre: "📘 أدب كلاسيكي" },
    { id: 30, name: "Doubleday",                            info: "📅 1897 — 📍 أمريكا",                 genre: "📘 روايات عالمية" },
    { id: 31, name: "Avery",                                info: "📅 1976 — 📍 أمريكا",                 genre: "📘 تطوير ذات ومال" },
    { id: 32, name: "Harriman House",                       info: "📅 1996 — 📍 بريطانيا",               genre: "📘 اقتصاد واستثمار" },
    { id: 33, name: "Harper",                               info: "📅 1817 — 📍 أمريكا",                 genre: "📘 من أقدم دور النشر" },
    { id: 34, name: "Harvill Secker",                       info: "📅 1910s تقريبًا — 📍 بريطانيا",     genre: "📘 أدب عالمي" },
    { id: 35, name: "New World Library",                    info: "📅 1977 — 📍 أمريكا",                 genre: "📘 روحانيات وتطوير ذات" },
    { id: 36, name: "Grand Central",                        info: "📅 1970s — 📍 أمريكا",                genre: "📘 روايات تجارية" },
    { id: 37, name: "Penguin Books",                        info: "📅 1935 — 📍 بريطانيا",               genre: "📘 من أكبر دور النشر" },
    { id: 38, name: "Picador",                              info: "📅 1972 — 📍 بريطانيا",               genre: "📘 أدب حديث" },
  ];

  return (
    // ✅ background: transparent حتى يظهر bng.png من content-area
    <div style={{ ...styles.container, background: 'transparent' }} dir="rtl">
      <h1 style={styles.title}>دور النشر المشاركة:</h1>

      <div style={styles.listContainer}>
        {publishingHouses.map((house) => (
          <div key={house.id} style={styles.greenBar}>
            <div style={styles.innerCard}>
              <img src={bookVector} alt="icon" style={styles.iconImage} />
              <span style={styles.text}>{house.name}</span>
            </div>
            <div style={styles.detailsContainer}>
              <div style={styles.detailRow}>{house.info}</div>
              <div style={styles.detailRow}>{house.genre}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    padding: '40px 20px',
    fontFamily: 'Arial, sans-serif',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  title: {
    width: '100%',
    maxWidth: '1100px',
    textAlign: 'right',
    fontSize: '50px',
    color: '#1a1a1a',
    marginBottom: '40px',
    fontWeight: 'bold',
  },
  listContainer: {
    width: '100%',
    maxWidth: '1100px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  greenBar: {
    backgroundColor: '#768844',
    height: '110px',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    padding: '0 15px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
  },
  innerCard: {
    backgroundColor: '#EBE2CD',
    padding: '10px 20px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    minWidth: '220px',
    marginLeft: '25px',
  },
  detailsContainer: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    gap: '8px',
  },
  detailRow: {
    color: '#ffffff',
    fontSize: '30px',
    fontWeight: '500',
  },
  text: {
    color: '#4a5d23',
    fontWeight: 'bold',
    fontSize: '28px',
  },
  iconImage: {
    width: '30px',
    height: '30px',
    objectFit: 'contain',
  },
};

export default Publishers;