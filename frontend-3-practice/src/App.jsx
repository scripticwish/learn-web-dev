import { useState, useMemo } from 'react';

// --- Константы ---
const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const MONTHS_GENITIVE = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const WEEKDAYS_SHORT = ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];
const WEEKDAYS_NAMES = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

const BASE_TIME_SLOTS = [
  { id: 1, time: '10:00', busy: false },
  { id: 2, time: '11:00', busy: true },
  { id: 3, time: '12:00', busy: false },
  { id: 4, time: '13:00', busy: true },
  { id: 5, time: '14:00', busy: false },
  { id: 6, time: '15:00', busy: false },
  { id: 7, time: '16:00', busy: false },
  { id: 8, time: '17:00', busy: false }
];

export default function App() {
  // Фиксируем "сегодня" при первом рендере
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  // --- Состояния ---
  const [currentViewDate, setCurrentViewDate] = useState(new Date(today));
  const [selectedDate, setSelectedDate] = useState(new Date(today));
  
  // Ищем первый свободный слот для дефолтного значения
  const defaultTime = BASE_TIME_SLOTS.find(slot => !slot.busy)?.time || null;
  const [selectedTime, setSelectedTime] = useState(defaultTime);

  // --- Обработчики ---
  const handlePrevMonth = () => {
    setCurrentViewDate(new Date(currentViewDate.getFullYear(), currentViewDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentViewDate(new Date(currentViewDate.getFullYear(), currentViewDate.getMonth() + 1, 1));
  };

  const handleSelectDay = (date) => {
    setSelectedDate(date);
    setSelectedTime(null); // Сбрасываем время при смене дня
  };

  const handleSelectTime = (time) => {
    setSelectedTime(time);
  };

  // --- Логика рендера календаря ---
  const year = currentViewDate.getFullYear();
  const month = currentViewDate.getMonth();
  
  const firstDay = new Date(year, month, 1).getDay();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const daysArray = [];
  for (let i = 1; i <= daysInMonth; i++) {
    daysArray.push(new Date(year, month, i));
  }

  // --- Информация для нижней панели ---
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
      {/* --- Шапка --- */}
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

      {/* --- Прогресс-бар --- */}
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

      {/* --- Основной контент --- */}
      <main className="container main-content">
        <div className="breadcrumbs">
          <a href="#">ОНЛАЙН-ЗАПИСЬ</a> <span>/</span> ШАГ 3 ИЗ 5
        </div>

        <div className="page-header">
          <h1>Выберите дату и время</h1>
          <p className="subtitle">Дмитрий Орлов · Стрижка + борода · 60 мин</p>
        </div>

        <div className="booking-grid">
          {/* --- Календарь --- */}
          <div className="card calendar">
            <div className="calendar__header">
              <h2>{MONTHS[month]} {year}</h2>
              <div className="calendar__nav">
                <button className="calendar__btn" onClick={handlePrevMonth}>&lt;</button>
                <button className="calendar__btn" onClick={handleNextMonth}>&gt;</button>
              </div>
            </div>
            
            <div className="calendar__grid">
              {WEEKDAYS_NAMES.map(day => (
                <div key={day} className="calendar__day-name">{day}</div>
              ))}
              
              {/* Пустые ячейки */}
              {Array.from({ length: startOffset }).map((_, i) => (
                <div key={`empty-${i}`} className="calendar__day calendar__day--empty"></div>
              ))}

              {/* Дни месяца */}
              {daysArray.map((date) => {
                const isPast = date < today;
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

          {/* --- Выбор времени --- */}
          <div className="card time-selector">
            <div className="time-selector__header">
              <span className="time-selector__date">
                {WEEKDAYS_SHORT[selectedDate.getDay()]}, {selectedDate.getDate()} {MONTHS_GENITIVE[selectedDate.getMonth()]}
              </span>
              <h2>Доступное время</h2>
            </div>
            
            <div className="time-grid">
              {BASE_TIME_SLOTS.map((slot) => {
                const isSelected = selectedTime === slot.time;
                let className = 'time-btn ';
                if (slot.busy) className += 'time-btn--disabled';
                else if (isSelected) className += 'time-btn--selected';

                return (
                  <button 
                    key={slot.id}
                    className={className}
                    onClick={() => !slot.busy && handleSelectTime(slot.time)}
                    disabled={slot.busy}
                  >
                    {slot.time}
                    {slot.busy && <><br /><span>Занято</span></>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* --- Нижняя панель --- */}
        <div className="action-bar">
          <a href="#" className="btn btn--outline">&larr; Назад</a>
          <div className="action-bar__info">{infoText}</div>
          <button className="btn btn--primary">Далее &rarr;</button>
        </div>
      </main>

      {/* --- Подвал --- */}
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