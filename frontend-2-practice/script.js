document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Данные и переменные ---
    const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    const MONTHS_GENITIVE = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    const WEEKDAYS_SHORT = ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];
    const WEEKDAYS_FULL = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];

    // Базовые слоты (как в макете). В реальном проекте могут приходить с сервера.
    const BASE_TIME_SLOTS = [
        { time: '10:00', busy: false },
        { time: '11:00', busy: true },
        { time: '12:00', busy: false },
        { time: '13:00', busy: true },
        { time: '14:00', busy: false },
        { time: '15:00', busy: false },
        { time: '16:00', busy: false },
        { time: '17:00', busy: false }
    ];

    // Текущая "сегодняшняя" дата для блокировки прошлого
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Состояние приложения
    let currentViewDate = new Date(today); // Какой месяц показываем
    let selectedDate = new Date(today);    // Какая дата выбрана
    let selectedTime = null;               // Какое время выбрано

    // --- 2. DOM Элементы ---
    const calendarMonthYearEl = document.getElementById('calendar-month-year');
    const calendarDaysEl = document.getElementById('calendar-days');
    const timeSlotsEl = document.getElementById('time-slots');
    const selectedDateLabelEl = document.getElementById('selected-date-label');
    const bottomPanelInfoEl = document.getElementById('bottom-panel-info');
    
    const prevMonthBtn = document.getElementById('prev-month');
    const nextMonthBtn = document.getElementById('next-month');

    // --- 3. Функции ---

    // Отрисовка календаря
    function renderCalendar() {
        const year = currentViewDate.getFullYear();
        const month = currentViewDate.getMonth();

        // Устанавливаем заголовок
        calendarMonthYearEl.textContent = `${MONTHS[month]} ${year}`;

        // Очищаем старые дни (оставляем только дни недели)
        const dayNames = Array.from(calendarDaysEl.querySelectorAll('.calendar__day-name'));
        calendarDaysEl.innerHTML = '';
        dayNames.forEach(el => calendarDaysEl.appendChild(el));

        // Вычисляем первый день месяца (0 - Вс, 1 - Пн, ...)
        const firstDay = new Date(year, month, 1).getDay();
        // Приводим к формату, где Пн - 0, Вс - 6
        const startOffset = firstDay === 0 ? 6 : firstDay - 1;

        // Пустые ячейки перед первым днем
        for (let i = 0; i < startOffset; i++) {
            const emptyCell = document.createElement('div');
            emptyCell.className = 'calendar__day calendar__day--empty';
            calendarDaysEl.appendChild(emptyCell);
        }

        // Количество дней в месяце
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        // Генерация дней
        for (let i = 1; i <= daysInMonth; i++) {
            const dayEl = document.createElement('div');
            dayEl.className = 'calendar__day';
            dayEl.textContent = i;

            const dateOfCell = new Date(year, month, i);
            dateOfCell.setHours(0, 0, 0, 0);

            // Проверка на прошлое
            if (dateOfCell < today) {
                dayEl.classList.add('calendar__day--disabled');
            } else {
                // Проверка, выбран ли этот день
                if (dateOfCell.getTime() === selectedDate.getTime()) {
                    dayEl.classList.add('calendar__day--selected');
                } else {
                    dayEl.classList.add('calendar__day--available');
                }

                // Обработчик клика
                dayEl.addEventListener('click', () => {
                    selectedDate = dateOfCell;
                    selectedTime = null; // Сбрасываем время при смене дня
                    renderCalendar();
                    renderTimeSlots();
                    updateBottomPanel();
                });
            }

            calendarDaysEl.appendChild(dayEl);
        }
    }

    // Отрисовка слотов времени
    function renderTimeSlots() {
        timeSlotsEl.innerHTML = '';

        // Формируем лейбл даты (например: ВТ, 16 ФЕВРАЛЯ)
        const weekday = WEEKDAYS_SHORT[selectedDate.getDay()];
        const day = selectedDate.getDate();
        const month = MONTHS_GENITIVE[selectedDate.getMonth()];
        selectedDateLabelEl.textContent = `${weekday}, ${day} ${month}`;

        // Рендерим кнопки
        BASE_TIME_SLOTS.forEach(slot => {
            const btn = document.createElement('button');
            btn.className = 'time-btn';
            btn.innerHTML = slot.busy ? `${slot.time}<br><span>Занято</span>` : slot.time;

            if (slot.busy) {
                btn.classList.add('time-btn--disabled');
            } else {
                if (selectedTime === slot.time) {
                    btn.classList.add('time-btn--selected');
                }
                
                btn.addEventListener('click', () => {
                    selectedTime = slot.time;
                    renderTimeSlots();
                    updateBottomPanel();
                });
            }
            timeSlotsEl.appendChild(btn);
        });
    }

    // Обновление нижней панели
    function updateBottomPanel() {
        const day = selectedDate.getDate();
        const month = MONTHS_GENITIVE[selectedDate.getMonth()];
        const year = selectedDate.getFullYear();

        if (selectedTime) {
            // Форматируем время окончания (добавляем 1 час)
            const [hours, minutes] = selectedTime.split(':');
            const endHour = String(Number(hours) + 1).padStart(2, '0');
            
            bottomPanelInfoEl.textContent = `Выбрано: ${day} ${month} ${year} · ${selectedTime}–${endHour}:${minutes}`;
        } else {
            bottomPanelInfoEl.textContent = `Выбрано: ${day} ${month} ${year}`;
        }
    }

    // --- 4. Обработчики кнопок листания ---
    prevMonthBtn.addEventListener('click', () => {
        currentViewDate.setMonth(currentViewDate.getMonth() - 1);
        renderCalendar();
    });

    nextMonthBtn.addEventListener('click', () => {
        currentViewDate.setMonth(currentViewDate.getMonth() + 1);
        renderCalendar();
    });

    // --- 5. Инициализация ---
    // Устанавливаем дефолтное время, чтобы при открытии сразу был выбор
    // (Ищем первый свободный слот)
    const firstFreeSlot = BASE_TIME_SLOTS.find(slot => !slot.busy);
    if (firstFreeSlot) {
        selectedTime = firstFreeSlot.time;
    }

    renderCalendar();
    renderTimeSlots();
    updateBottomPanel();
});