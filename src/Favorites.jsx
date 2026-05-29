import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useFavorites } from './FavoritesContext';

const Favorites = () => {
  const navigate = useNavigate();
  const { favorites, removeFavorite } = useFavorites();

  return (
    <div style={{ minHeight: '100vh', direction: 'rtl', fontFamily: 'Arial, sans-serif', padding: '30px 20px', position: 'relative' }}>
      <button
        onClick={() => navigate('/profile')}
        style={{ position: 'absolute', top: '20px', left: '20px', backgroundColor: 'transparent', border: '2px solid #5A6E3F', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', color: '#5A6E3F', fontWeight: 'bold' }}
      >
        <ArrowRight size={16} /> رجوع
      </button>

     
           <div
        style={{
          textAlign: 'center',
          marginBottom: '35px',
          marginTop: '10px',
        }}
      >
        <div
          style={{
            display: 'inline-block',
            border: '2.5px ',
            borderRadius: '50px',
            padding: '30px 50px',
            fontSize: '26px',
            fontWeight: 'bold',
            color: '#222',

            backgroundColor:  "#E7D89F",
          }}
        >
          كتبي المفضلة
        </div>
    </div>

      {favorites.length === 0 ? (
        <div style={{ textAlign: 'center', fontSize: '20px', color: '#666', marginTop: '60px' }}>
          📚 لم تضف أي كتب للمفضلة بعد
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '25px', padding: '0 5%' }}>
          {favorites.map((book) => (
            <div key={book.id} style={{ backgroundColor: '#505d25', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
              {book.img ? (
                <div style={{ width: '100%', height: '220px', backgroundImage: `url(${book.img})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
              ) : (
                <div style={{ width: '100%', height: '220px', backgroundColor: '#3d4a35', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '50px' }}>📚</div>
              )}
              <div style={{ padding: '12px', color: 'white', textAlign: 'right' }}>
                <h4 style={{ margin: '0 0 6px', fontSize: '18px' }}>{book.title}</h4>
                <p style={{ margin: '2px 0', fontSize: '14px', opacity: 0.8 }}>{book.author}</p>
                <p style={{ margin: '2px 0', fontSize: '14px', opacity: 0.8 }}>{book.publisher}</p>
                <button
                  onClick={() => removeFavorite(book.id)}
                  style={{ marginTop: '10px', width: '100%', padding: '7px', backgroundColor: '#c0392b', border: 'none', borderRadius: '20px', color: 'white', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer' }}
                >
                  ✕ إزالة من المفضلة
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Favorites;