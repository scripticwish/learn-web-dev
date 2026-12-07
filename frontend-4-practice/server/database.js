// Имитация базы данных
export const database = {
  // "Сегодня" по мнению сервера
  today: "2026-12-07", 
  
  // Слоты на 20 мая
  slots_2026_12_07: [
    { id: 1, time: '10:00', busy: false },
    { id: 2, time: '11:00', busy: true },
    { id: 3, time: '12:00', busy: false },
    { id: 4, time: '13:00', busy: true },
    { id: 5, time: '14:00', busy: false },
    { id: 6, time: '15:00', busy: false },
    { id: 7, time: '16:00', busy: false },
    { id: 8, time: '17:00', busy: false }
  ],
  
  // Слоты на 21 мая (для примера)
  slots_2026_12_08: [
    { id: 1, time: '10:00', busy: true },
    { id: 2, time: '11:00', busy: false },
    { id: 3, time: '12:00', busy: false },
    { id: 4, time: '13:00', busy: false },
    { id: 5, time: '14:00', busy: true },
  ]
};