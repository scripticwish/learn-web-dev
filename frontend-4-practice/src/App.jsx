import { useState, useEffect } from 'react';
import { fetchToday, fetchSlots } from './api';

const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const MONTHS_GENITIVE = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const WEEKDAYS_SHORT = ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];
const WEEKDAYS_NAMES = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export default function App() {
  const [serverToday, setServerToday] = useState(null);
  const [slots, setSlots] = useState([]);
  
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isSlotsLoading, setIsSlotsLoading] = useState(false);
  const [error, setError] = useState(null);

  const [currentViewDate, setCurrentViewDate] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);

  // Загрузка слотов
  const loadSlotsForDate = async (dateObj) => {
    try {
      setIsSlotsLoading(true);
      setError(null);
      
      const datePayload = {
        day: dateObj.getDate(),
        month: dateObj.getMonth(), 
        year: dateObj.getFullYear()
      };
      
      const response = await fetchSlots(datePayload);
      
      const fetchedSlots = response.slots || [];
      setSlots(fetchedSlots);
      
      // Ищем первый свободный слот (у нас в базе свойство busy)
      const firstFree = fetchedSlots.find(s => s.busy === false);
      setSelectedTime(firstFree ? firstFree.time : null);
      
    } catch (err) {
      setError(err.message);
      setSlots([]);
      setSelectedTime(null);
    } finally {
      setIsSlotsLoading(false);
    }
  };

  // Первичная загрузка
  useEffect(() => {
    async function loadInitialData() {
      try {
        setIsInitialLoading(true);
        setError(null);
        
        const todayData = await fetchToday(); 
        
        // Создаем дату из объекта { day, month, year }
        const todayDate = new Date(todayData.year, todayData.month, todayData.day);
        
        setServerToday(todayDate);
        setSelectedDate(todayDate);
        setCurrentViewDate(new Date(todayData.year, todayData.month, 1));
        
        await loadSlotsForDate(todayDate);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsInitialLoading(false);
      }
    }
    loadInitialData();
  }, []);

  const handlePrevMonth = () => {
    if (isSlotsLoading) return; 
    setCurrentViewDate(new Date(currentViewDate.getFullYear(), currentViewDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    if (isSlotsLoading) return;
    setCurrentViewDate(new Date(currentViewDate.getFullYear(), currentViewDate.getMonth() + 1, 1));
  };

  const handleSelectDay = (date) => {
    if (date < serverToday) return;
    setSelectedDate(date);
    setSelectedTime(null);
    loadSlotsForDate(date);
  };

  const handleSelectTime = (time) => {
    setSelectedTime(time);
  };

  if (isInitialLoading) return <div style={{ padding: '50px', textAlign: 'center', fontSize: '20px' }}>Загрузка...</div>;
  
  if (error && !serverToday) {
    return (
      <div style={{ padding: '50px', textAlign: 'center', color: 'red' }}>
        <h2>Ошибка: {error}</h2>
        <button onClick={() => window.location.reload()} style={{ marginTop: '10px', padding: '10px' }}>Повторить</button>
      </div>
    );
  }

  if (!selectedDate || isNaN(selectedDate.getTime()) || !currentViewDate || isNaN(currentViewDate.getTime())) {
    return <div style={{ padding: '50px', textAlign: 'center' }}>Ошибка в данных с сервера (дата не распознана)</div>;
  }

  const year = currentViewDate.getFullYear();
  const month = currentViewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysArray = Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1));

  const dayNum = selectedDate.getDate();
  const monthName = MONTHS_GENITIVE[selectedDate.getMonth()];
  const yearNum = selectedDate.getFullYear();
  let infoText = `Выбрано: ${dayNum} ${monthName} ${yearNum}`;
  
  if (selectedTime) {
    const [hours, minutes] = selectedTime.split(':');
    const endHour = String(Number(hours) + 1).padStart(2, '0');
    infoText += ` · ${selectedTime}–${endHour}:${minutes}`;
  }

  return (
    <>
      <header className="header">
        <div className="container header__container">
          <a href="#" className="header__logo">КОНТУР.</a>
          <nav className="header__nav">
            <a href="#">Услуги</a>
            <a href="#">Запись</a>
            <a href="#">Команда</a>
            <a href="#">Отзывы</a>
            <a href="#">Контакты</a>
          </nav>
          <a href="#" className="btn btn--primary header__btn">Записаться ↗</a>
        </div>
      </header>

      <div className="container">
        <div className="steps">
          {['01 Мастер', '02 Услуга', '03 Дата и время', '04 Контакты', '05 Проверка'].map((step, index) => (
            <div key={index} className={`step ${index === 2 ? 'step--active' : ''}`}>
              <div className="step__line"></div>
              <span className="step__text">{step}</span>
            </div>
          ))}
        </div>
      </div>

      <main className="container main-content">
        <div className="breadcrumbs">
          <a href="#">ОНЛАЙН-ЗАПИСЬ</a> <span>/</span> ШАГ 3 ИЗ 5
        </div>

        <div className="page-header">
          <h1>Выберите дату и время</h1>
          <p className="subtitle">Дмитрий Орлов · Стрижка + борода · 60 мин</p>
        </div>

        <div className="booking-grid">
          <div className="card calendar">
            <div className="calendar__header">
              <h2>{MONTHS[month]} {year}</h2>
              <div className="calendar__nav">
                <button className="calendar__btn" onClick={handlePrevMonth} disabled={isSlotsLoading}>&lt;</button>
                <button className="calendar__btn" onClick={handleNextMonth} disabled={isSlotsLoading}>&gt;</button>
              </div>
            </div>
            
            <div className="calendar__grid">
              {WEEKDAYS_NAMES.map(day => (
                <div key={day} className="calendar__day-name">{day}</div>
              ))}
              
              {Array.from({ length: startOffset }).map((_, i) => (
                <div key={`empty-${i}`} className="calendar__day calendar__day--empty"></div>
              ))}

              {daysArray.map((date) => {
                const isPast = date < serverToday;
                const isSelected = date.getTime() === selectedDate.getTime();
                
                let className = 'calendar__day ';
                if (isPast) className += 'calendar__day--disabled';
                else if (isSelected) className += 'calendar__day--selected';
                else className += 'calendar__day--available';

                return (
                  <div 
                    key={date.getTime()} 
                    className={className}
                    onClick={() => !isPast && handleSelectDay(date)}
                  >
                    {date.getDate()}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card time-selector">
            <div className="time-selector__header">
              <span className="time-selector__date">
                {WEEKDAYS_SHORT[selectedDate.getDay()]}, {selectedDate.getDate()} {MONTHS_GENITIVE[selectedDate.getMonth()]}
              </span>
              <h2>Доступное время</h2>
            </div>
            
            {isSlotsLoading ? (
              <div style={{ padding: '20px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                Загрузка слотов...
              </div>
            ) : error ? (
              <div style={{ padding: '20px', textAlign: 'center', color: 'var(--color-primary)' }}>
                {error}
                <br />
                <button 
                  onClick={() => loadSlotsForDate(selectedDate)} 
                  style={{ marginTop: '10px', background: 'none', border: '1px solid currentColor', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', color: 'inherit' }}
                >
                  Повторить
                </button>
              </div>
            ) : (
              <div className="time-grid">
                {slots.length === 0 ? (
                  <p style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--color-text-muted)' }}>Нет доступного времени</p>
                ) : (
                  slots.map((slot) => {
                    // В вашей БД свойство называется busy, а не available
                    const isBusy = slot.busy === true;
                    const isSelected = selectedTime === slot.time;
                    
                    let className = 'time-btn ';
                    if (isBusy) className += 'time-btn--disabled';
                    else if (isSelected) className += 'time-btn--selected';

                    return (
                      <button 
                        key={slot.id} // Лучше использовать id из базы
                        className={className}
                        onClick={() => !isBusy && handleSelectTime(slot.time)}
                        disabled={isBusy}
                      >
                        {slot.time}
                        {isBusy && <><br /><span>Занято</span></>}
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>

        <div className="action-bar">
          <a href="#" className="btn btn--outline">&larr; Назад</a>
          <div className="action-bar__info">{infoText}</div>
          <button className="btn btn--primary">Далее &rarr;</button>
        </div>
      </main>

      <footer className="footer">
        <div className="container footer__container">
          <div className="footer__col">
            <a href="#" className="footer__logo">КОНТУР.</a>
            <p>Барбершоп на Садовой</p>
          </div>
          <div className="footer__col">
            <h4>КОНТАКТЫ</h4>
            <p>📍 ул. Садовая, 15, Москва</p>
            <p>📞 +7 (495) 123-45-67</p>
          </div>
          <div className="footer__col">
            <h4>РЕЖИМ РАБОТЫ</h4>
            <p>Пн-Пт: 9:00 – 21:00</p>
            <p>Сб-Вс: 10:00 – 19:00</p>
          </div>
        </div>
        <div className="container footer__bottom">
          <p>© 2026 Контур. Все права защищены.</p>
          <a href="#">Политика конфиденциальности</a>
        </div>
      </footer>
    </>
  );
}