import React, { createContext, useContext, useState } from 'react';

const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }) => {
  const [favorites, setFavorites] = useState([]);
  // ✅ تحسين: bookedEvents تخزّن الكائنات الكاملة كـ object مفتاحه id
  // هيك MySchedule.jsx وSchedule.jsx يشتغلوا مع نفس البيانات
  const [bookedEvents, setBookedEvents] = useState({});

  const addFavorite = (book) => {
    if (!favorites.some(fav => fav.id === book.id)) {
      setFavorites(prev => [...prev, book]);
    }
  };

  const removeFavorite = (bookId) => {
    setFavorites(prev => prev.filter(fav => fav.id !== bookId));
  };

  // ✅ bookEvent تقبل الكائن كامل وتخزنه بـ id كمفتاح
  const bookEvent = (event) => {
    setBookedEvents(prev => ({ ...prev, [event.id]: event }));
  };

  const cancelEvent = (eventId) => {
    setBookedEvents(prev => {
      const updated = { ...prev };
      delete updated[eventId];
      return updated;
    });
  };

  // ✅ isBooked تتحقق إذا كانت الفعالية محجوزة
  const isBooked = (eventId) => Boolean(bookedEvents[eventId]);

  return (
    <FavoritesContext.Provider value={{
      favorites,
      addFavorite,
      removeFavorite,
      bookedEvents,
      bookEvent,
      cancelEvent,
      isBooked,
    }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => useContext(FavoritesContext);