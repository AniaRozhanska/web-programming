# Лабораторна робота №10

## Створення серверного застосунку на Node.js

**Навчальний проєкт:** «Акустична варта»

**Виконала:** ____________________ (ПІБ, група)

**Репозиторій:** https://github.com/AniaRozhanska/web-programming

**Публічний URL API:** https://acoustic-watch-server-4dg5.onrender.com

---

## 1. Мета роботи

Навчитися створювати простий серверний застосунок на Node.js та Express, запускати його локально, працювати з HTTP-маршрутами та розгортати сервер в Інтернеті на Render.com.

## 2. Використане програмне забезпечення

- Node.js та npm
- Visual Studio Code
- Git і GitHub
- Render.com (безкоштовний план Free)
- Браузер Google Chrome

## 3. Хід роботи

### 3.1. Створення проєкту та встановлення Express

Проєкт створено в окремій папці `lab_10` репозиторію `web-programming`:

```bash
npm init -y
npm install express
```

Після встановлення з'явилися `package-lock.json` і папка `node_modules`, а Express додався до `dependencies`. Щоб `node_modules` не потрапила в GitHub, створено файл `.gitignore`:

```
node_modules/
.env
```

### 3.2. Структура проєкту

```
lab_10/
├── src/
│   ├── data/
│   │   └── sensors.js
│   └── server.js
├── .gitignore
├── package.json
└── package-lock.json
```

### 3.3. Налаштування package.json

Додано `"type": "module"` (щоб використовувати `import`/`export`) і два скрипти запуску:

```json
{
  "name": "acoustic-watch-server",
  "version": "1.0.0",
  "type": "module",
  "main": "src/server.js",
  "scripts": {
    "start": "node src/server.js",
    "dev": "node --watch src/server.js"
  },
  "dependencies": {
    "express": "^5.1.0"
  }
}
```

- `npm start` — звичайний запуск, його використовує Render;
- `npm run dev` — запуск під час розробки, сервер автоматично перезапускається після зміни файлів.

### 3.4. Дані датчиків

Поки що замість бази даних використовується масив у файлі `src/data/sensors.js`:

```javascript
const sensors = [
  { id: 1, name: 'Сенсор Центр', district: 'Галицький', noiseLevel: 72, status: 'active' },
  { id: 2, name: 'Сенсор Сихів', district: 'Сихівський', noiseLevel: 65, status: 'active' },
  { id: 3, name: 'Сенсор Левандівка', district: 'Залізничний', noiseLevel: 58, status: 'inactive' },
  { id: 4, name: 'Сенсор Підзамче', district: 'Шевченківський', noiseLevel: 76, status: 'active' },
  { id: 5, name: 'Сенсор Новий Львів', district: 'Сихівський', noiseLevel: 61, status: 'active' }
];

export default sensors;
```

### 3.5. Express-сервер

Файл `src/server.js`:

```javascript
import express from 'express';
import sensors from './data/sensors.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// ---------- Основні маршрути ----------

app.get('/', (req, res) => {
  res.json({ message: 'Acoustic Watch API is running (v2)' });
});

app.get('/api/sensors', (req, res) => {
  res.json(sensors);
});

// ---------- Самостійні маршрути ----------
// Оголошуються ДО /api/sensors/:id, інакше "active" сприймається як id.

app.get('/api/sensors/active', (req, res) => {
  const activeSensors = sensors.filter((item) => item.status === 'active');
  res.json(activeSensors);
});

app.get('/api/sensors/noisy', (req, res) => {
  const min = req.query.min === undefined ? 70 : Number(req.query.min);

  if (Number.isNaN(min)) {
    return res.status(400).json({ message: 'Parameter min must be a number' });
  }

  const noisySensors = sensors.filter((item) => item.noiseLevel > min);
  res.json(noisySensors);
});

app.get('/api/sensors/district/:district', (req, res) => {
  const district = req.params.district.toLowerCase();
  const result = sensors.filter((item) => item.district.toLowerCase() === district);

  if (result.length === 0) {
    return res.status(404).json({ message: 'No sensors in this district' });
  }

  res.json(result);
});

app.get('/api/stats', (req, res) => {
  const total = sensors.length;
  const active = sensors.filter((item) => item.status === 'active').length;
  const levels = sensors.map((item) => item.noiseLevel);
  const averageNoise = Math.round((levels.reduce((sum, v) => sum + v, 0) / total) * 10) / 10;

  res.json({
    total,
    active,
    inactive: total - active,
    averageNoise,
    maxNoise: Math.max(...levels),
    minNoise: Math.min(...levels)
  });
});

// ---------- Один датчик за id ----------

app.get('/api/sensors/:id', (req, res) => {
  const sensorId = Number(req.params.id);
  const sensor = sensors.find((item) => item.id === sensorId);

  if (!sensor) {
    return res.status(404).json({ message: 'Sensor not found' });
  }

  res.json(sensor);
});

// ---------- Обробка помилок ----------

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
});
```

Основні моменти коду:

- `process.env.PORT || 3000`: локально сервер працює на порту 3000, а на Render порт задає платформа;
- `Number(req.params.id)`: параметр маршруту завжди рядок, тому перед порівнянням його перетворюють на число;
- якщо датчик не знайдено, сервер повертає код **404** і повідомлення `Sensor not found`;
- обробник невідомих маршрутів (404) та обробник помилок (500) стоять у кінці, після всіх маршрутів.

### 3.6. Перелік маршрутів API

| Метод | Маршрут | Опис | Коди відповіді |
| --- | --- | --- | --- |
| GET | `/` | Перевірка роботи сервера | 200 |
| GET | `/api/sensors` | Усі датчики | 200 |
| GET | `/api/sensors/:id` | Один датчик за id | 200, 404 |
| GET | `/api/sensors/active` | Тільки активні датчики *(самостійно)* | 200 |
| GET | `/api/sensors/noisy?min=70` | Датчики з рівнем шуму вище порогу *(самостійно)* | 200, 400 |
| GET | `/api/sensors/district/:district` | Датчики певного району *(самостійно)* | 200, 404 |
| GET | `/api/stats` | Статистика: кількість, середній, макс. і мін. рівень шуму *(самостійно)* | 200 |
| — | будь-який інший | Невідомий маршрут | 404 |

## 4. Локальний запуск і перевірка

Сервер запущено командою:

```bash
npm run dev
```

У терміналі з'явилося повідомлення `Server is running on port 3000`.

**Рис. 1.** Головний маршрут `http://localhost:3000/`

![Головний маршрут локально](img/1.png)

**Рис. 2.** Список усіх датчиків `http://localhost:3000/api/sensors`

![Усі датчики локально](img/2.png)

**Рис. 3.** Один датчик `http://localhost:3000/api/sensors/1`

![Датчик з id 1 локально](img/3.png)

## 5. Завантаження на GitHub

Сервер додано окремою папкою `lab_10` у наявний репозиторій `web-programming`:

```bash
git add .
git commit -m "lab10"
git push origin main
```

Під час `git push` виникла помилка автентифікації (`Authentication failed`). Річ у тім, що GitHub не приймає звичайний пароль для Git-операцій. Проблему розв'язано так: на GitHub створено Personal Access Token з правом `repo`, а під час `push` його введено замість пароля. Токен збережено у Keychain macOS (`credential.helper osxkeychain`).

## 6. Розгортання на Render.com

На Render створено Web Service, підключений до репозиторію `web-programming`, з такими налаштуваннями:

| Поле | Значення |
| --- | --- |
| Name | `acoustic-watch-server` |
| Branch | `main` |
| Root Directory | `lab_10` (сервер лежить у підпапці репозиторію) |
| Runtime | Node |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Instance Type | Free |

Змінну `PORT` окремо не створювали: Render передає її сам.

Публічна адреса сервісу: **https://acoustic-watch-server-4dg5.onrender.com**

**Рис. 4.** Датчик з id 1 на Render: `/api/sensors/1`

![Датчик з id 1 на Render](img/4.png)

**Рис. 5.** Неіснуючий датчик на Render: `/api/sensors/999` (код 404, `Sensor not found`)

![Датчик 999 на Render](img/5.png)

## 7. Оновлення застосунку через git push

Текст головного маршруту змінено на `Acoustic Watch API is running (v2)`, після чого зміни відправлено на GitHub:

```bash
git add .
git commit -m "Update server"
git push origin main
```

Render автоматично (Auto-Deploy) зібрав і розгорнув нову версію. Після оновлення сторінки головний маршрут показує новий текст.

**Рис. 6.** Головний маршрут на Render після оновлення

![Оновлений головний маршрут на Render](img/6.png)

## 8. Висновок

У ході роботи створено серверний застосунок «Акустична варта» на Node.js з використанням Express. Реалізовано GET-маршрути для отримання всіх датчиків і одного датчика за id з обробкою помилки 404. Додатково самостійно реалізовано маршрути для активних датчиків, гучних датчиків, фільтрації за районом і загальної статистики, а також обробку невідомих маршрутів (404) і внутрішніх помилок (500).

Сервер перевірено локально, завантажено в GitHub і розгорнуто на Render.com, тож API доступне за публічною адресою. Також перевірено автоматичне оновлення: після `git push` у гілку `main` Render сам розгорнув нову версію застосунку.

## 9. Відповіді на контрольні питання

**1. Для чого Node.js потрібний у цій лабораторній роботі?**

Node.js дозволяє виконувати JavaScript поза браузером. У цій роботі він запускає наш код як серверну програму, яка приймає HTTP-запити та повертає відповіді у форматі JSON.

**2. Що спрощує Express у порівнянні зі створенням HTTP-сервера вручну?**

Без Express через `http.createServer` довелося б вручну розбирати URL і метод запиту, виставляти заголовки та перетворювати дані на JSON. В Express маршрут записується одним рядком `app.get(...)`. Параметри доступні через `req.params` і `req.query`, а `res.json()` сам формує JSON-відповідь із правильними заголовками.

**3. Що таке маршрут і з яких двох частин його зручно описувати?**

Маршрут визначає, як сервер реагує на конкретний запит. Його зручно описувати двома частинами: HTTP-методом (наприклад, `GET`) і шляхом (наприклад, `/api/sensors`).

**4. Для чого потрібний package.json?**

`package.json` описує Node.js-проєкт: назву, версію, тип модулів, npm-скрипти та залежності. За ним команда `npm install` відновлює всі потрібні пакети, а Render дізнається, як зібрати й запустити сервер.

**5. Яка різниця між npm start та npm run dev у нашому проєкті?**

`npm start` виконує `node src/server.js`, тобто звичайний запуск сервера; саме цю команду використовує Render. `npm run dev` виконує `node --watch src/server.js`: Node стежить за змінами у файлах і автоматично перезапускає сервер, що зручно під час розробки.

**6. Що означає HTTP-код 404 у маршруті /api/sensors/:id?**

Код 404 означає, що запитаний ресурс не знайдено: у масиві немає датчика з таким id (наприклад, `/api/sensors/999`). Сервер при цьому працює нормально і повертає повідомлення `Sensor not found`.

**7. Навіщо використовувати process.env.PORT, а не тільки число 3000?**

На хостингу порт визначає платформа і передає його через змінну середовища `PORT` (на Render зазвичай 10000). Якщо жорстко вказати 3000, Render не знайде відкритий порт і сервіс не запуститься. Запис `process.env.PORT || 3000` працює і на Render, і локально, де змінна не задана.

**8. Чим localhost відрізняється від URL сервера на Render?**

`localhost` означає ваш власний комп'ютер, тож адреса `http://localhost:3000` доступна лише на ньому і лише поки сервер запущений у терміналі. URL `https://acoustic-watch-server-4dg5.onrender.com` веде на сервер у хмарі Render, який доступний будь-кому в Інтернеті через HTTPS.

**9. Що відбувається після git push у гілку main, якщо на Render увімкнений Auto-Deploy?**

Render отримує сповіщення про новий коміт, завантажує свіжий код із GitHub, виконує Build Command (`npm install`) і Start Command (`npm start`), а потім замінює стару версію сервісу на нову. Хід розгортання видно на вкладці Events/Deploys. Після завершення за публічним URL працює вже оновлений застосунок.
