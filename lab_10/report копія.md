# Лабораторна робота №11

## Створення REST API для бази

**Навчальний проєкт:** «Акустична варта»


**Репозиторій:** https://github.com/AniaRozhanska/web-programming

**Код сервера:** `lab_10/acoustic-watch-server` (продовження проєкту з лабораторної №10)

**Публічний URL API:** https://acoustic-watch-server-4dg5.onrender.com

---

## 1. Мета роботи

Розширити наявний Express-сервер: реалізувати створення, читання, повне оновлення та видалення датчиків, перевірку вхідних даних і коректні HTTP-відповіді. Навчитися перевіряти API через Thunder Client і оновлювати застосунок на Render.

## 2. Використане програмне забезпечення

- Node.js та npm
- Visual Studio Code з розширенням Thunder Client
- Git і GitHub
- Render.com (Web Service з лабораторної №10)

## 3. Теоретичні відомості

REST API працює з ресурсами за адресами, а дію позначає HTTP-метод. Ресурс цієї роботи — датчики шуму: `/api/sensors` позначає всю колекцію, а `/api/sensors/2` — датчик з id 2.

| Операція CRUD | Метод | Шлях | Успішний код |
| --- | --- | --- | --- |
| Create | POST | `/api/sensors` | 201 Created |
| Read | GET | `/api/sensors`, `/api/sensors/:id` | 200 OK |
| Update | PUT | `/api/sensors/:id` | 200 OK |
| Delete | DELETE | `/api/sensors/:id` | 204 No Content |

Для некоректних даних або ID сервер повертає **400 Bad Request**, для неіснуючого датчика чи маршруту — **404 Not Found**, а для непередбаченої помилки сервера — **500 Internal Server Error**.

## 4. Структура проєкту

Проєкт з лабораторної №10 розділено на три частини:

- `app.js` створює й налаштовує Express;
- `server.js` лише запускає HTTP-сервер;
- `routes/sensors.routes.js` містить усі маршрути датчиків.

```
acoustic-watch-server/
├── src/
│   ├── data/
│   │   └── sensors.js
│   ├── routes/
│   │   └── sensors.routes.js
│   ├── app.js
│   └── server.js
├── .gitignore
├── package.json
└── package-lock.json
```

**Рис. 1.** Структура проєкту у VS Code

![Структура проєкту](img/03_project_structure.png)

## 5. Реалізація

### 5.1. src/app.js

```javascript
import express from "express";
import sensorsRouter from "./routes/sensors.routes.js";

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Acoustic Watch API is running" });
});

app.use("/api/sensors", sensorsRouter);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((err, req, res, next) => {
  if (err.status === 400 && err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON" });
  }
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

export default app;
```

Тут `express.json()` перетворює JSON із тіла запиту на об'єкт `req.body`. Обробник 404 стоїть після всіх маршрутів, а обробник помилок із чотирма параметрами — останнім. Синтаксично неправильний JSON дає відповідь 400 `Invalid JSON`.

### 5.2. src/server.js

```javascript
import app from "./app.js";

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server is running on port ${PORT}`);
});
```

### 5.3. src/routes/sensors.routes.js

```javascript
import { Router } from "express";
import sensors from "../data/sensors.js";

const router = Router();
let nextId = Math.max(0, ...sensors.map((s) => s.id)) + 1;

function validSensor(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return false;
  }
  return typeof data.name === "string" && data.name.trim() !== ""
    && typeof data.district === "string" && data.district.trim() !== ""
    && typeof data.noiseLevel === "number"
    && Number.isFinite(data.noiseLevel)
    && data.noiseLevel >= 0 && data.noiseLevel <= 120
    && (data.status === "active" || data.status === "inactive");
}

function parseId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

// Самостійне завдання 8.1: фільтри ?status=... і ?district=...
router.get("/", (req, res) => {
  const { status, district } = req.query;
  let result = sensors;

  if (status !== undefined) {
    result = result.filter((item) => item.status === status);
  }

  if (district !== undefined) {
    const wanted = String(district).trim().toLowerCase();
    result = result.filter((item) => item.district.toLowerCase() === wanted);
  }

  res.json(result);
});

// Самостійне завдання 8.2: статистика (оголошено ДО "/:id")
router.get("/stats", (req, res) => {
  const total = sensors.length;
  const active = sensors.filter((item) => item.status === "active").length;
  const inactive = sensors.filter((item) => item.status === "inactive").length;
  const sum = sensors.reduce((acc, item) => acc + item.noiseLevel, 0);
  const averageNoiseLevel = total === 0 ? 0 : Math.round((sum / total) * 10) / 10;

  res.json({ total, active, inactive, averageNoiseLevel });
});

router.get("/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: "Invalid sensor ID" });
  }
  const sensor = sensors.find((item) => item.id === id);
  if (!sensor) {
    return res.status(404).json({ message: "Sensor not found" });
  }
  res.json(sensor);
});

router.post("/", (req, res) => {
  if (!validSensor(req.body)) {
    return res.status(400).json({ message: "Invalid sensor data" });
  }
  const { name, district, noiseLevel, status } = req.body;
  const sensor = {
    id: nextId++, name: name.trim(), district: district.trim(),
    noiseLevel, status
  };
  sensors.push(sensor);
  res.status(201).json(sensor);
});

router.put("/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: "Invalid sensor ID" });
  }
  const sensor = sensors.find((item) => item.id === id);
  if (!sensor) {
    return res.status(404).json({ message: "Sensor not found" });
  }
  if (!validSensor(req.body)) {
    return res.status(400).json({ message: "Invalid sensor data" });
  }
  const { name, district, noiseLevel, status } = req.body;
  sensor.name = name.trim();
  sensor.district = district.trim();
  sensor.noiseLevel = noiseLevel;
  sensor.status = status;
  res.json(sensor);
});

router.delete("/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: "Invalid sensor ID" });
  }
  const index = sensors.findIndex((item) => item.id === id);
  if (index === -1) {
    return res.status(404).json({ message: "Sensor not found" });
  }
  sensors.splice(index, 1);
  res.status(204).send();
});

export default router;
```

### 5.4. Пояснення

- `validSensor()` приймає датчик, лише якщо `name` і `district` — непорожні рядки, `noiseLevel` — число від 0 до 120, а `status` — `active` або `inactive`. Для решти даних сервер повертає 400 `Invalid sensor data`.
- `parseId()` перетворює параметр URL (рядок) на додатне ціле число. Значення на зразок `abc`, `0` чи `1.5` дають 400 `Invalid sensor ID`.
- Клієнт не передає id: його видає сервер з лічильника `nextId`. Лічильник лише зростає, тож після видалення id не повторюються.
- PUT змінює тільки дозволені поля, тому id змінити не можна.
- DELETE видаляє елемент через `splice(index, 1)` і повертає 204 без тіла.
- **Самостійне завдання:** `GET /api/sensors` підтримує фільтри `?status=` і `?district=`, які можна поєднувати. Фільтр району нечутливий до регістру, а за відсутності збігів сервер повертає `[]` з кодом 200. Маршрут `GET /api/sensors/stats` рахує загальну кількість датчиків, кількість активних і неактивних та середній рівень шуму; для порожнього масиву середнє дорівнює 0, а не `NaN`. Маршрут `/stats` оголошено перед `/:id`, щоб слово `stats` не сприймалося як ID.

## 6. Локальна перевірка

Сервер запущено командою `npm run dev` у папці `lab_10/acoustic-watch-server`.

**Рис. 2.** `GET /`: сервер працює

![GET /](./img_01/01_browser_root.png)

**Рис. 3.** `GET /api/sensors`: список із 5 датчиків (200)

![GET /api/sensors](./img_01/02_browser_sensors.png)

**Рис. 4.** `GET /api/sensors/1`: датчик з id 1 (200)

![GET /api/sensors/1](./img/4.png)

**Рис. 5.** `GET /api/sensors/5`: датчик з id 5 (200)

![GET /api/sensors/5](./img_01/05_get_sensor_5.png)

**Рис. 6.** `GET /api/sensors/abc`: некоректний ID (400 `Invalid sensor ID`)

![GET /api/sensors/abc](./img_01/06_get_abc_400.png)

### 6.1. Перевірка в Thunder Client

| № | Запит | Очікуваний код | Рисунок |
| --- | --- | --- | --- |
| 1 | `GET /api/sensors` | 200 | Рис. 3 |
| 2 | `GET /api/sensors/1` | 200 | Рис. 4 |
| 3 | `POST /api/sensors` з усіма правильними полями | 201 | Рис. 7 |
| 4 | `GET /api/sensors/6` (новий датчик) | 200 | Рис. 8 |
| 5 | `PUT /api/sensors/6` з усіма правильними полями | 200 | Рис. 9 |
| 6 | `DELETE /api/sensors/6` | 204 | Рис. 10 |
| 7 | `GET /api/sensors/6` (після видалення) | 404 | Рис. 11 |
| 8 | `POST` з порожнім `name` | 400 | Рис. 12 |
| 9 | `POST` з `"noiseLevel": "70"` | 400 | Рис. 13 |
| 10 | `PUT /api/sensors/1` з `"status": "unknown"` | 400 | Рис. 14 |
| 11 | `GET /api/sensors/abc` | 400 | Рис. 6 |
| 12 | `GET /api/sensors/999` | 404 | Рис. 15 |

Тіло запиту POST (№3):

```json
{
  "name": "Сенсор Парк",
  "district": "Галицький",
  "noiseLevel": 54,
  "status": "active"
}
```

Тіло запиту PUT (№5):

```json
{
  "name": "Сенсор Парк Оновлений",
  "district": "Личаківський",
  "noiseLevel": 63,
  "status": "inactive"
}
```



### 6.2. Самостійне завдання

| Запит | Очікуваний результат |
| --- | --- |
| `GET /api/sensors?status=active` | 4 активні датчики (id 1, 2, 4, 5) |
| `GET /api/sensors?district=Галицький` | 1 датчик (id 1) |
| `GET /api/sensors?status=active&district=Сихівський` | 2 датчики (id 2, 5) |
| `GET /api/sensors/stats` | `{"total":5,"active":4,"inactive":1,"averageNoiseLevel":66.4}` |

**Рис. 16.** Фільтр за статусом

![Filter status](img_01/16_filter_status.png)

**Рис. 17.** Фільтр за районом

![Filter district](img_01/17_filter_district.png)

**Рис. 18.** Обидва фільтри одночасно

![Filter both](img_01/18_filter_both.png)

**Рис. 19.** Статистика датчиків

![Stats](img_01/19_stats.png)

## 7. Оновлення на Render

Зміни збережено в репозиторії `web-programming` і відправлено на GitHub:

```bash
git add lab_10 lab_11
git commit -m "Add sensors REST API"
git push origin main
```

Auto-Deploy на Render запустив нове розгортання. Після статусу **Deploy live** запити було повторено на публічній адресі `https://acoustic-watch-server-4dg5.onrender.com`.

**Рис. 20.** Успішний deployment на Render

![Render deploy](img_01/20_render_deploy.png)

**Рис. 21.** Перевірка API на Render

![Render API](img_01/21_render_api.png)

Дані зберігаються тільки в пам'яті процесу Node.js. Після перезапуску, нового deployment або засинання безкоштовного сервісу масив знову завантажується з `sensors.js`, і зміни, внесені через POST/PUT/DELETE, зникають. Постійне зберігання буде реалізовано через MongoDB у наступній роботі.

## 8. Висновок

У ході роботи Express-сервер «Акустична варта» розширено до повноцінного REST API. Реалізовано всі CRUD-операції над датчиками: GET (список і один датчик), POST, PUT і DELETE. Вхідні дані перевіряються, а сервер повертає коректні коди 200, 201, 204, 400 та 404.

Код поділено на `app.js`, `server.js` і `routes/sensors.routes.js` з використанням `express.Router()`. Самостійно додано фільтрацію списку за статусом і районом та маршрут статистики. API перевірено локально і на Render.

## 9. Відповіді на контрольні питання

**1. Чим відрізняються POST і PUT для датчиків?**

POST надсилається на колекцію `/api/sensors` і створює новий датчик, id для якого генерує сервер. PUT надсилається на конкретний датчик `/api/sensors/:id` і повністю замінює поля `name`, `district`, `noiseLevel` і `status`, залишаючи id без змін.

**2. Чому після створення датчика повертаємо 201, а не 200?**

Код 201 Created точно повідомляє клієнту, що з'явився новий ресурс, а не просто виконано запит. Тому клієнт розуміє, що створення вдалося, ще до розбору тіла відповіді.

**3. Коли сервер має повернути 204 і чому не потрібний JSON?**

Після успішного DELETE. Датчика більше немає, тож повертати нічого. Сам код 204 No Content означає «дію виконано, тіла немає», і це не помилка.

**4. Яку роль виконує express.json() для POST-запиту?**

`express.json()` читає тіло запиту з `Content-Type: application/json`, перетворює його на JavaScript-об'єкт і записує в `req.body`. Без нього `req.body` був би `undefined`. Синтаксично неправильний JSON він передає обробнику помилок, і сервер відповідає 400 `Invalid JSON`.

**5. Чим відрізняються req.params, req.query та req.body?**

`req.params` містить частини шляху, описані в маршруті: для `/api/sensors/6` це `id = "6"`. `req.query` містить параметри після знака `?`, наприклад `?status=active`. `req.body` містить дані з тіла POST- або PUT-запиту після обробки `express.json()`.

**6. Чому req.params.id потрібно перевіряти й перетворювати на число?**

Параметри URL завжди є рядками, а id датчиків — числами, тому `"6" === 6` дає `false`. Крім того, клієнт може надіслати `abc`, `-1` або `1.5`. Для таких значень сервер має одразу повернути 400, а не шукати датчик.

**7. Що станеться, якщо клієнт надішле noiseLevel у лапках?**

`"70"` — це рядок, а не число. Перевірка `typeof data.noiseLevel === "number"` не пройде, і сервер поверне 400 `Invalid sensor data`.

**8. Чому сервер сам генерує ID?**

Тільки сервер знає, які id уже зайняті. Якби id задавав клієнт, можна було б створити два датчики з однаковим id або перезаписати чужий. Лічильник `nextId` також гарантує, що id видалених датчиків не повторяться.

**9. Чому маршрут /stats треба оголосити раніше за /:id?**

Express перевіряє маршрути по черзі. Шаблону `/:id` відповідає будь-яке слово, тож якби він стояв першим, запит `/stats` потрапив би в нього з `id = "stats"` і повернув би 400 `Invalid sensor ID`.

**10. Що відбудеться з доданим датчиком після перезапуску Render?**

Датчик зникне. Масив існує лише в пам'яті процесу Node.js, тому після перезапуску, нового deployment або пробудження сервісу після сну він знову завантажується з `sensors.js` з п'ятьма початковими датчиками.

**11. Чому Angular має звертатися до API, а не до масиву sensors.js?**

Angular працює в браузері користувача, а `sensors.js` лежить на сервері, тож прямого доступу до нього немає. Через API всі клієнти бачать ті самі дані, а сервер їх перевіряє. Крім того, сховище можна замінити (масив на MongoDB), не змінюючи frontend.

**12. Які зміни будуть потрібні, щоб зберігати датчики постійно?**

Потрібно підключити зовнішню базу даних (у наступній роботі — MongoDB) і зберігати рядок підключення у змінній середовища: `.env` локально та Environment на Render. Роботу з масивом (`find`, `push`, `splice`) треба замінити на запити до бази. Маршрути й HTTP-коди при цьому залишаться тими самими.
