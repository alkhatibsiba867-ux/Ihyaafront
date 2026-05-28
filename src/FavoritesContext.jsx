import React, { createContext, useContext, useState } from 'react';

const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }) => {
  const [favorites, setFavorites] = useState([]);
  const [bookedEvents, setBookedEvents] = useState([]);

  const addFavorite = (book) => {
    if (!favorites.some(fav => fav.id === book.id)) {
      setFavorites([...favorites, book]);
    }
  };

  const removeFavorite = (bookId) => {
    setFavorites(favorites.filter(fav => fav.id !== bookId));
  };

  const bookEvent = (event) => {
    if (!bookedEvents.some(e => e.id === event.id)) {
      setBookedEvents([...bookedEvents, event]);
    }
  };

  const cancelEvent = (eventId) => {
    setBookedEvents(bookedEvents.filter(e => e.id !== eventId));
  };

  const isBooked = (eventId) => bookedEvents.some(e => e.id === eventId);

  return (
    <FavoritesContext.Provider value={{ favorites, addFavorite, removeFavorite, bookedEvents, bookEvent, cancelEvent, isBooked }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => useContext(FavoritesContext);