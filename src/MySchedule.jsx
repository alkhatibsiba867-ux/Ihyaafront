import React from 'react';
import { CalendarDays, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useFavorites } from './FavoritesContext';

const MySchedule = () => {
  const navigate = useNavigate();
  const { bookedEvents, cancelEvent } = useFavorites();

  const colors = {
    darkGreen: '#5A6E3F',
    lightBeige: '#EBE2CD',
    gold: '#C9A84C',
    red: '#c0392b',
    yellowCard: '#F5E17A',
  };

  const eventsList = Object.values(bookedEvents);

  return (
    <div
      style={{
        minHeight: '100vh',
        direction: 'rtl',
        fontFamily: "'Segoe UI', Tahoma, Arial, sans-serif",
   
        padding: '30px 20px',
        position: 'relative',
      }}
    >
      <button
        onClick={() => navigate('/profile')}
        style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          backgroundColor: 'transparent',
          border: `2px solid ${colors.darkGreen}`,
          borderRadius: '8px',
          padding: '6px 12px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          color: colors.darkGreen,
          fontWeight: 'bold',
        }}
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
            border: '2.5px solid #333',
            borderRadius: '25px',
            padding: '10px 40px',
            fontSize: '26px',
            fontWeight: 'bold',
            color: '#222',
            backgroundColor: 'rgba(255,255,255,0.6)',
          }}
        >
          جدول فعالياتي
        </div>
      </div>

      {eventsList.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            fontSize: '20px',
            color: '#666',
            marginTop: '60px',
          }}
        >
          📅 لم تحجز أي فعاليات بعد
        </div>
      ) : (
        <div
          style={{
            maxWidth: '700px',
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '22px',
          }}
        >
          {eventsList.map((event) => (
            <div
              key={event.id}
              style={{
                display: 'flex',
                borderRadius: '10px',
                overflow: 'hidden',
                boxShadow: '0 4px 14px rgba(0,0,0,0.15)',
              }}
            >
              {/* القسم الأخضر */}
              <div
                style={{
                  flex: 1,
                  backgroundColor: colors.darkGreen,
                  padding: '16px 18px 12px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div
                  style={{
                    color: 'white',
                    textAlign: 'right',
                  }}
                >
                  <div
                    style={{
                      fontSize: '15px',
                      fontWeight: 'bold',
                      marginBottom: '4px',
                    }}
                  >
                    اسم الفعالية: {event.title}
                  </div>

                  <div
                    style={{
                      borderBottom: '1px solid rgba(255,255,255,0.3)',
                      marginBottom: '6px',
                    }}
                  />

                  <div
                    style={{
                      fontSize: '13px',
                      marginBottom: '2px',
                    }}
                  >
                    مدير الفعالية: {event.manager}
                  </div>

                  <div style={{ fontSize: '13px' }}>
                    نبذة: {event.info}
                  </div>
                </div>

                <button
                  onClick={() => cancelEvent(event.id)}
                  style={{
                    marginTop: '12px',
                    backgroundColor: colors.red,
                    border: 'none',
                    borderRadius: '20px',
                    padding: '7px 18px',
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    alignSelf: 'flex-start',
                  }}
                >
                  ✕ إلغاء حجز
                </button>
              </div>

              {/* القسم الأصفر */}
              <div
                style={{
                  width: '110px',
                  backgroundColor: colors.yellowCard,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '14px 10px',
                  gap: '8px',
                  flexShrink: 0,
                }}
              >
                <CalendarDays
                  size={32}
                  color={colors.darkGreen}
                />

                <div
                  style={{
                    textAlign: 'center',
                    fontSize: '12px',
                    color: '#333',
                    lineHeight: '1.8',
                  }}
                >
                  <div style={{ fontWeight: 'bold' }}>
                    {event.date}
                  </div>

                  <div>{event.time}</div>

                  <div>{event.location}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MySchedule;