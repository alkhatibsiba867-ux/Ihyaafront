import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaSearch } from "react-icons/fa";

function Search() {
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const pages = [
    { name: "الصفحة الرئيسية", path: "/", icon: "🏠" },
    { name: "الكتب", path: "/books", icon: "📚" },
    { name: "الفعاليات", path: "/events", icon: "🎭" },
    { name: "دور النشر", path: "/publishers", icon: "🏢" },
    { name: "خريطة المعرض", path: "/map", icon: "🗺️" },
    { name: "الملف الشخصي", path: "/profile", icon: "👤" },
    { name: "تسجيل الدخول", path: "/login", icon: "🔑" },
    { name: "المفضلة", path: "/favorites", icon: "❤️" },
    { name: "الإعدادات", path: "/settings", icon: "⚙️" }
  ];

  const filteredPages = pages.filter((page) =>
    page.name.includes(searchTerm)
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        paddingTop: "120px",
      }}
    >
      <div
        style={{
          width: "90%",
          maxWidth: "850px",
          backdropFilter: "blur(10px)",
          borderRadius: "25px",
          padding: "35px",
          boxShadow: "0 15px 40px rgba(0,0,0,0.15)",
        }}
      >
        <h1
          style={{
            textAlign: "center",
            color: "#43542E",
            marginBottom: "30px",
            fontSize: "38px",
          }}
        >
          🔍 البحث في المعرض
        </h1>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            background: "#fff",
            borderRadius: "15px",
            padding: "12px 20px",
            border: "2px solid #43542E",
            marginBottom: "30px",
          }}
        >
          <FaSearch color="#43542E" size={22} />

          <input
            type="text"
            placeholder="ابحث عن الكتب أو الفعاليات أو دور النشر..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              flex: 1,
              border: "none",
              outline: "none",
              fontSize: "18px",
              marginRight: "10px",
              background: "transparent",
            }}
          />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))",
            gap: "15px",
          }}
        >
          {filteredPages.map((page, index) => (
            <div
              key={index}
              onClick={() => navigate(page.path)}
              style={{
                background: "#43542E",
                borderRadius: "18px",
                padding: "20px",
                cursor: "pointer",
                transition: "0.3s",
                textAlign: "center",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              }}
            >
              <div style={{ fontSize: "35px", marginBottom: "10px" }}>
                {page.icon}
              </div>

              <h3
                style={{
                  color: "#F2E19D",
                  margin: 0,
                  
                  fontSize: "20px",
                }}
              >
                {page.name}
              </h3>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Search;