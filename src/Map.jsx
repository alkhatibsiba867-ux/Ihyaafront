import React, { useState, useRef } from 'react';
import './App.css';
import { MapContainer, ImageOverlay, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import map from './assets/map.png';

const DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
});
L.Marker.prototype.options.icon = DefaultIcon;

const SelectedIcon = L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
});

// ── دور النشر فقط ── إحداثيات مضبوطة على الخريطة الفعلية
const sections = [
    // العمود الأيسر (x=245)
    { id: 1,  name: "دار الفكر",        hall: "منطقة القراءة", category: "أدب",    position: [1333, 245], books: 45, description: "متخصصة في الأدب العربي والتراث" },
    { id: 2,  name: "دار المعرفة",      hall: "منطقة القراءة", category: "علوم",   position: [1238, 245], books: 32, description: "الكتب العلمية والتقنية" },
    { id: 3,  name: "دار الرشيد",       hall: "منطقة القراءة", category: "أطفال",  position: [1138, 245], books: 28, description: "كتب الأطفال والتعليم المبكر" },
    { id: 4,  name: "دار الآداب",       hall: "منطقة القراءة", category: "أدب",    position: [1038, 245], books: 60, description: "روايات وقصص عربية وعالمية" },
    { id: 5,  name: "مكتبة النور",      hall: "منطقة القراءة", category: "دين",    position: [938,  245], books: 38, description: "الكتب الدينية والإسلامية" },
    { id: 6,  name: "دار الأوائل",      hall: "منطقة القراءة", category: "تاريخ",  position: [838,  245], books: 25, description: "كتب التاريخ والحضارات" },
    { id: 7,  name: "دار بترا",         hall: "منطقة القراءة", category: "أدب",    position: [738,  245], books: 42, description: "الشعر والأدب المعاصر" },
    { id: 8,  name: "دار قدمس",         hall: "منطقة القراءة", category: "علوم",   position: [638,  245], books: 30, description: "الفلسفة والعلوم الاجتماعية" },
    { id: 9,  name: "دار كنعان",        hall: "منطقة القراءة", category: "أطفال",  position: [538,  245], books: 20, description: "القصص التعليمية والمصورة" },

    // العمود الأيمن (x=330)
    { id: 10, name: "دار الحصاد",       hall: "منطقة القراءة", category: "أدب",    position: [1333, 330], books: 55, description: "الرواية السورية المعاصرة" },
    { id: 11, name: "دار الينابيع",     hall: "منطقة القراءة", category: "تاريخ",  position: [1238, 330], books: 33, description: "التاريخ السوري والعربي" },
    { id: 12, name: "دار التكوين",      hall: "منطقة القراءة", category: "أدب",    position: [1138, 330], books: 48, description: "الأدب الحديث والمترجم" },
    { id: 13, name: "دار المدى",        hall: "منطقة القراءة", category: "علوم",   position: [1038, 330], books: 40, description: "العلوم والتكنولوجيا" },
    { id: 14, name: "دار الفرات",       hall: "منطقة القراءة", category: "أطفال",  position: [938,  330], books: 22, description: "كتب الأطفال والقصص الخيالية" },
    { id: 15, name: "بيت الحكمة",       hall: "منطقة القراءة", category: "دين",    position: [838,  330], books: 50, description: "الفقه والعلوم الإسلامية" },
    { id: 16, name: "دار النمير",       hall: "منطقة القراءة", category: "تاريخ",  position: [738,  330], books: 18, description: "الحضارات القديمة والآثار" },
    { id: 17, name: "دار طلاس",         hall: "منطقة القراءة", category: "أدب",    position: [638,  330], books: 65, description: "الأدب والفكر والثقافة" },
    { id: 18, name: "دار ميسلون",       hall: "منطقة القراءة", category: "علوم",   position: [538,  330], books: 27, description: "الاقتصاد والإدارة" },
];

const categoryColors = {
    "أدب":    "#5c761a",
    "علوم":   "#1a6b76",
    "أطفال":  "#e07b00",
    "دين":    "#6b1a76",
    "تاريخ":  "#761a1a",
};

const categoryIcons = {
    "أدب":    "📚",
    "علوم":   "🔬",
    "أطفال":  "🎨",
    "دين":    "☪️",
    "تاريخ":  "🏛️",
};

function FlyToMarker({ position }) {
    const map = useMap();
    if (position) map.flyTo(position, 0, { duration: 1.2 });
    return null;
}

function Map() {
    const bounds = [[0, 0], [1498, 1050]];
    const [search, setSearch]                     = useState('');
    const [selectedCategory, setSelectedCategory] = useState('الكل');
    const [selectedSection, setSelectedSection]   = useState(null);
    const [flyTo, setFlyTo]                       = useState(null);
    const markerRefs                              = useRef({});

    const categories = ['الكل', ...Object.keys(categoryColors)];

    const filtered = sections.filter(s => {
        const matchSearch   = s.name.includes(search) || s.hall.includes(search);
        const matchCategory = selectedCategory === 'الكل' || s.category === selectedCategory;
        return matchSearch && matchCategory;
    });

    const handleSelectSection = (section) => {
        setSelectedSection(section);
        setFlyTo(section.position);
        setTimeout(() => { markerRefs.current[section.id]?.openPopup(); }, 1300);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', paddingTop: '70px', height: '100vh', direction: 'rtl' }}>
            <h2 style={{ textAlign: 'center', color: '#32a6c6', padding: '12px 0', fontSize: '1.4rem' }}>
                🗺️ خريطة أجنحة معرض إحياء للكتاب
            </h2>

            <div style={{ display: 'flex', flex: 1, overflow: 'hidden', gap: '10px', padding: '0 16px 16px' }}>

                {/* ===== الشريط الجانبي ===== */}
                <div style={{
                    width: '280px', minWidth: '240px', display: 'flex', flexDirection: 'column',
                    gap: '10px', overflowY: 'auto', background: '#f9f9f9',
                    borderRadius: '12px', padding: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}>
                    <input
                        type="text"
                        placeholder="🔍 ابحث عن دار نشر..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        style={{
                            padding: '8px 12px', borderRadius: '8px', border: '1.5px solid #ccc',
                            fontSize: '0.9rem', outline: 'none', direction: 'rtl', width: '100%'
                        }}
                    />

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {categories.map(cat => (
                            <button key={cat} onClick={() => setSelectedCategory(cat)} style={{
                                padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem',
                                border: 'none', cursor: 'pointer',
                                background: selectedCategory === cat ? (categoryColors[cat] || '#32a6c6') : '#e0e0e0',
                                color: selectedCategory === cat ? '#fff' : '#333', transition: 'all 0.2s'
                            }}>
                                {cat !== 'الكل' ? categoryIcons[cat] + ' ' : ''}{cat}
                            </button>
                        ))}
                    </div>

                    <p style={{ fontSize: '0.8rem', color: '#888', margin: '0' }}>{filtered.length} دار نشر</p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', overflowY: 'auto' }}>
                        {filtered.length === 0 ? (
                            <p style={{ color: '#aaa', textAlign: 'center', marginTop: '20px' }}>لا توجد نتائج</p>
                        ) : (
                            filtered.map(section => (
                                <div key={section.id} onClick={() => handleSelectSection(section)} style={{
                                    padding: '10px 12px', borderRadius: '10px',
                                    background: selectedSection?.id === section.id ? '#e8f5e9' : '#fff',
                                    border: `2px solid ${selectedSection?.id === section.id ? categoryColors[section.category] : '#eee'}`,
                                    cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.06)'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>
                                            {categoryIcons[section.category]} {section.name}
                                        </span>
                                        <span style={{
                                            fontSize: '0.7rem', padding: '2px 8px', borderRadius: '12px',
                                            background: categoryColors[section.category], color: '#fff'
                                        }}>
                                            {section.category}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: '0.78rem', color: '#666', marginTop: '4px' }}>
                                        📍 {section.hall} &nbsp;|&nbsp; 📖 {section.books} كتاب
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* ===== الخريطة ===== */}
                <div style={{
                    flex: 1, borderRadius: '12px', overflow: 'hidden',
                    border: '2px solid #ddd', boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}>
                    <MapContainer
                        crs={L.CRS.Simple}
                        bounds={bounds}
                        maxZoom={2}
                        minZoom={-2}
                        style={{ height: '100%', width: '100%' }}
                    >
                        <ImageOverlay url={map} bounds={bounds} />
                        {flyTo && <FlyToMarker position={flyTo} />}

                        {filtered.map(section => (
                            <Marker
                                key={section.id}
                                position={section.position}
                                icon={selectedSection?.id === section.id ? SelectedIcon : DefaultIcon}
                                ref={ref => { markerRefs.current[section.id] = ref; }}
                                eventHandlers={{ click: () => setSelectedSection(section) }}
                            >
                                <Popup maxWidth={220}>
                                    <div style={{ direction: 'rtl', fontFamily: 'Arial, sans-serif' }}>
                                        <h4 style={{ margin: '0 0 6px', color: categoryColors[section.category] }}>
                                            {categoryIcons[section.category]} {section.name}
                                        </h4>
                                        <p style={{ margin: '2px 0', fontSize: '0.85rem', color: '#555' }}>📍 {section.hall}</p>
                                        <p style={{ margin: '2px 0', fontSize: '0.85rem', color: '#555' }}>📖 {section.books} كتاب متاح</p>
                                        <p style={{ margin: '6px 0 0', fontSize: '0.82rem', color: '#777' }}>{section.description}</p>
                                    </div>
                                </Popup>
                            </Marker>
                        ))}
                    </MapContainer>
                </div>
            </div>

            {selectedSection && (
                <div style={{
                    margin: '0 16px 12px', padding: '10px 16px', background: '#fff', borderRadius: '10px',
                    border: `2px solid ${categoryColors[selectedSection.category]}`,
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.08)'
                }}>
                    <span style={{ fontWeight: 'bold', color: categoryColors[selectedSection.category] }}>
                        {categoryIcons[selectedSection.category]} {selectedSection.name}
                    </span>
                    <span style={{ color: '#666', fontSize: '0.85rem' }}>
                        {selectedSection.hall} &nbsp;|&nbsp; {selectedSection.books} كتاب &nbsp;|&nbsp; {selectedSection.description}
                    </span>
                    <button onClick={() => setSelectedSection(null)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem', color: '#aaa' }}>✕</button>
                </div>
            )}
        </div>
    );
}

export default Map;
