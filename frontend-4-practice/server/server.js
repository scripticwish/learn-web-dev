import { database } from './database.js';

export default function mockServerPlugin() {
  return {
    name: 'mock-server',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
        
        // 1. Отдаем "сегодня"
        if (req.url === '/api/booking/today') {
          await delay(1000);
          res.setHeader('Content-Type', 'application/json');
          
          // Разбиваем строку "2026-12-07" на объект { day, month, year }
          const dateParts = database.today.split('-');
          const dateObj = {
            year: Number(dateParts[0]),
            month: Number(dateParts[1]) - 1, // Месяц 0-индексный (Декабрь = 11)
            day: Number(dateParts[2])
          };
          
          res.end(JSON.stringify(dateObj)); 
          return;
        }

        // 2. Отдаем слоты
        if (req.url.startsWith('/api/slots')) {
          const url = new URL(req.url, `http://${req.headers.host}`);
          const day = url.searchParams.get('day');
          const month = url.searchParams.get('month');
          const year = url.searchParams.get('year');
          
          await delay(1000);
          res.setHeader('Content-Type', 'application/json');

          if (!day || !month || !year) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Нужны параметры day, month, year' }));
            return;
          }

          // Формируем ключ так, как он записан в database.js (через подчеркивания)
          // Месяц прибавляем 1, так как с клиента он приходит 0-индексным
          const formattedMonth = String(Number(month) + 1).padStart(2, '0');
          const formattedDay = String(day).padStart(2, '0');
          // Ищем слоты по ключу
          const key = `slots_${year}_${formattedMonth}_${formattedDay}`;
          
          // Если на этот день нет расписания в базе, 
          // отдаем стандартный набор слотов (чтобы интерфейс не был пустым)
          let slots = database[key];
          
          if (!slots) {
            slots = [
              { id: 1, time: '09:00', busy: false },
              { id: 2, time: '10:00', busy: false },
              { id: 3, time: '11:00', busy: true }, // Занято
              { id: 4, time: '12:00', busy: false },
              { id: 5, time: '13:00', busy: false },
              { id: 6, time: '14:00', busy: true }, // Занято
              { id: 7, time: '15:00', busy: false },
              { id: 8, time: '16:00', busy: false }
            ];
          }
          
          res.end(JSON.stringify({ 
            date: { day: Number(day), month: Number(month), year: Number(year) }, 
            slots: slots 
          }));
          return;
        }

        next();
      });
    }
  };
}