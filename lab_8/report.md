# Звіт до лабораторної роботи №8

## Тема: Робота з даними з API на TypeScript

## Мета: Отримати практичні навички опису структури даних з API за допомогою `interface` у TypeScript, виконання асинхронних HTTP-запитів (`fetch` та `async/await`), передачі типізованого масиву `Sensor[]` між функціями, компіляції TypeScript у JavaScript та відображення отриманих даних на HTML-сторінці проєкту «Акустична варта».

* **Налаштування проєкту та TypeScript:** Ініціалізовано Node.js-проєкт (`npm init -y`), встановлено TypeScript як dev-залежність (`npm install -D typescript`) та налаштовано конфігурацію у `tsconfig.json` (`target: "ES2020"`, `module: "ES2020"`, `strict: true`, `rootDir: "./src"`, `outDir: "./dist"`).
* **Підготовка MockAPI:** Використано створений у сервісі MockAPI проєкт із префіксом `/api/v1` та ресурсом `sensors`, заповненим тестовими записами з полями `id`, `name`, `district`, `noiseLevel` та `status`.
* **Типізація моделі даних:** У файлі `src/sensors.ts` створено `interface Sensor`, який суворо описує структуру об'єкта сенсора (`id: string`, `name: string`, `district: string`, `noiseLevel: number`, `status: "active" | "inactive"`).
* **Реалізація асинхронного завантаження (`loadSensors`):** Написано функцію `async function loadSensors(): Promise<void>`, яка виконує GET-запит до MockAPI endpoint (`https://6ae0c4dbbe3bc8fead97e3a8.mockapi.io/api/v1/sensors`), перевіряє статус відповіді (`response.ok`), парсить дані у типізований масив `const sensors: Sensor[] = await response.json()` та обробляє можливі помилки у блоці `try/catch`.
* **Типізований рендеринг у DOM (`renderSensors`):** Реалізовано функцію `renderSensors(sensors: Sensor[]): void`, яка через типізований селектор `document.querySelector<HTMLDivElement>()` знаходить контейнер, перевіряє його наявність, очищає попередній вміст та створює HTML-картки (`div.sensor-card`) для кожного сенсора.
* **Компіляція та підключення до HTML:** Виконано компіляцію вихідного коду `src/sensors.ts` у `dist/sensors.js` за допомогою компілятора `tsc` та підключено згенерований ES-модуль у `index.html` (`<script type="module" src="./dist/sensors.js"></script>`).
* **Перевірка результатів у DevTools:** Запущено проєкт через локальний сервер, перевірено у вкладці **Network** успішне завантаження `sensors.js` і запиту до `/sensors`, а у вкладці **Console** — відсутність помилок.

---

## 🛠 Використані технології
* **TypeScript** (`interface`, типізація масивів `Sensor[]`, `Promise<void>`, `querySelector<HTMLDivElement>()`)
* **HTML5 / CSS3** (Семантична розмітка та стилізація карток сенсорів)
* **JavaScript (ES2020 Modules)** (Скомпільований код у `dist/sensors.js`, `async/await`, `fetch()`)
* **Node.js / npm / tsc** (Середовище збірки та компілятор TypeScript)
* **MockAPI** (Тестовий REST API сервіс)
* **DevTools** (Вкладки Network та Console для перевірки запитів і модулів)