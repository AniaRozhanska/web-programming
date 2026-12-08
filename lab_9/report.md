# Лабораторна робота №9

## Створення простого Angular-застосунку («Todo list»)



**Репозиторій:** https://github.com/AniaRozhanska/web-programming

**Застосунок на GitHub Pages:** https://aniarozhanska.github.io/web-programming/lab_9/acoustic-watch/dist/acoustic-watch/browser/

---

## 1. Мета роботи

Навчитися створювати простий Angular-застосунок, працювати з компонентом і шаблоном, відображати список даних, обробляти натискання кнопок, виконувати production build та публікувати готовий застосунок через GitHub Pages.

## 2. Середовище розробки

Встановлено Angular CLI:

```bash
npm install -g @angular/cli
ng version
```

| Інструмент | Версія |
| --- | --- |
| Angular CLI | 22.3.0 |
| Node.js | 24.22.2 |
| npm | 11.19.1 |
| Операційна система | macOS (darwin arm64) |

**Рис. 1.** Результат команди `ng version`

![ng version](img/01_ng_version.png)

## 3. Створення проєкту

Проєкт створено в папці `lab_9` репозиторію `web-programming`:

```bash
ng new acoustic-watch --routing=false --style=css --skip-tests --skip-git
cd acoustic-watch
ng serve --open
```

- `--routing=false`: маршрутизація в цій роботі не потрібна;
- `--style=css`: стилі пишуться звичайним CSS;
- `--skip-tests`: файли unit-тестів `*.spec.ts` не створюються;
- `--skip-git`: Angular не створює власний `.git`, бо проєкт лежить усередині наявного репозиторію.

Застосунок створено як standalone, без `AppModule`.

Основні файли, з якими велася робота:

| Файл | Призначення |
| --- | --- |
| `src/app/sensor.ts` | Модель (interface) датчика |
| `src/app/app.ts` | Логіка основного компонента |
| `src/app/app.html` | HTML-шаблон компонента |
| `src/app/app.css` | Стилі компонента |

## 4. Модель датчика: sensor.ts

```typescript
export interface Sensor {
  id: number;
  name: string;
  district: string;
  noiseLevel: number;
  status: 'active' | 'inactive';
}
```

Interface описує, які поля має кожен датчик і якого вони типу. TypeScript перевіряє, щоб усі об'єкти в масиві `sensors` відповідали цій формі.

## 5. Логіка компонента: app.ts

```typescript
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Sensor } from './sensor';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  sensors: Sensor[] = [
    { id: 1, name: 'Сенсор Центр', district: 'Галицький', noiseLevel: 72, status: 'active' },
    { id: 2, name: 'Сенсор Сихів', district: 'Сихівський', noiseLevel: 58, status: 'active' },
    { id: 3, name: 'Сенсор Левандівка', district: 'Залізничний', noiseLevel: 45, status: 'inactive' }
  ];

  newName = '';
  newDistrict = '';
  newNoiseLevel: number | null = null;

  addSensor() {
    const name = this.newName.trim();
    const district = this.newDistrict.trim();

    if (!name || !district || this.newNoiseLevel === null) {
      return;
    }

    const nextId = this.sensors.length
      ? Math.max(...this.sensors.map(sensor => sensor.id)) + 1
      : 1;

    this.sensors.push({
      id: nextId,
      name,
      district,
      noiseLevel: this.newNoiseLevel,
      status: 'active'
    });

    this.newName = '';
    this.newDistrict = '';
    this.newNoiseLevel = null;
  }

  deleteSensor(id: number) {
    this.sensors = this.sensors.filter(sensor => sensor.id !== id);
  }

  toggleStatus(id: number) {
    const sensor = this.sensors.find(sensor => sensor.id === id);

    if (sensor) {
      sensor.status = sensor.status === 'active' ? 'inactive' : 'active';
    }
  }
}
```

- `FormsModule` підключено для `[(ngModel)]` у полях форми.
- `sensors` — масив із трьома початковими датчиками. Дані зберігаються тільки в пам'яті, тож після перезавантаження сторінки список повертається до початкового.
- `addSensor()` перевіряє, що всі поля заповнені, обчислює новий `id` і додає датчик зі статусом `active`, після чого очищає поля форми.
- `deleteSensor()` залишає в масиві всі датчики, крім вибраного.
- `toggleStatus()` перемикає `active` на `inactive` і навпаки.

## 6. Шаблон і стилі: app.html, app.css

```html
<main class="container">
  <h1>Акустична варта</h1>
  <p class="subtitle">Список датчиків міського шуму</p>

  <section class="sensor-form">
    <h2>Додати датчик</h2>
    <input type="text" placeholder="Назва датчика" [(ngModel)]="newName" />
    <input type="text" placeholder="Район" [(ngModel)]="newDistrict" />
    <input type="number" placeholder="Рівень шуму, дБ" [(ngModel)]="newNoiseLevel" />
    <button type="button" (click)="addSensor()">Додати датчик</button>
  </section>

  <section class="sensor-list">
    @for (sensor of sensors; track sensor.id) {
      <article class="sensor-card" [class.inactive]="sensor.status === 'inactive'">
        <h3>{{ sensor.name }}</h3>
        <p>Район: {{ sensor.district }}</p>
        <p>Рівень шуму: {{ sensor.noiseLevel }} дБ</p>
        <p>Статус: <strong>{{ sensor.status }}</strong></p>

        <div class="actions">
          <button type="button" (click)="toggleStatus(sensor.id)">Змінити статус</button>
          <button type="button" class="delete-button" (click)="deleteSensor(sensor.id)">Видалити</button>
        </div>
      </article>
    } @empty {
      <p>Датчиків поки немає.</p>
    }
  </section>
</main>
```

| Синтаксис | Що означає |
| --- | --- |
| `@for (sensor of sensors; track sensor.id)` | Повторює картку для кожного датчика з масиву |
| `@empty` | Показується, коли масив порожній |
| `{{ sensor.name }}` | Підставляє значення з компонента в HTML |
| `(click)="..."` | Викликає метод після натискання кнопки |
| `[(ngModel)]="..."` | Двостороннє зв'язування поля вводу зі змінною |
| `[class.inactive]="..."` | Додає CSS-клас `inactive`, коли умова істинна |

У `app.css` задано сітку карток, оформлення форми та кнопок. Неактивні датчики (`.sensor-card.inactive`) мають сірий фон і прозорість 0.55, тому візуально відрізняються від активних.

## 7. Перевірка роботи (ng serve)

Застосунок запущено командою `ng serve --open` і відкрито за адресою `http://localhost:4200`.

**Рис. 2.** Початковий список із трьох датчиків. «Сенсор Левандівка» має статус `inactive` і відображається блідим.

![Початковий список](img/02_app_initial.png)

**Рис. 3.** Додано новий датчик

![Додавання датчика](img/03_add_sensor.png)

**Рис. 4.** Статус датчика змінено на `inactive`

![Зміна статусу](img/04_toggle_status.png)

**Рис. 5.** Датчик видалено зі списку

![Видалення датчика](img/05_delete_sensor.png)

## 8. Production build (ng build)

Готові файли для публікації створено командою:

```bash
ng build --base-href ./
```

Параметр `--base-href ./` робить шляхи до JS- і CSS-файлів відносними. Завдяки цьому збірка працює і на локальному сервері, і в підпапці GitHub Pages.

Після збірки з'явилася папка `dist/acoustic-watch/browser` з файлами `index.html`, `main-2Y5H2TRT.js`, `styles-5INURTSO.css` і `favicon.ico`. Під час створення проєкту було увімкнено SSR, тому поруч із `browser/` є також папка `server/`. Для GitHub Pages вона не потрібна: Pages публікує лише статичні файли з `browser/`.

**Рис. 6.** Вміст папки `dist/acoustic-watch/browser`

![Папка dist](img/06_dist_folder.png)

**Рис. 7.** Файл `dist/acoustic-watch/browser/index.html`

![index.html зі збірки](img/07_dist_index_html.png)

Production-версію перевірено через локальний HTTP-сервер, а не відкриттям файлу через `file://`:

```bash
npx http-server dist/acoustic-watch/browser
```

**Рис. 8.** Production-версія застосунку на `http://127.0.0.1:8080`

![Production-версія](img/08_prod_http_server.png)

## 9. Публікація на GitHub Pages

Проєкт разом із папками `src` і `dist` додано в репозиторій `web-programming` у папку `lab_9`. Папку `node_modules` не завантажено: її відновлює `npm install`.

Щоб `dist` потрапила в репозиторій, з файлу `lab_9/acoustic-watch/.gitignore` видалено рядок `/dist`. Angular CLI додає його за замовчуванням, і без цього GitHub Pages повертав помилку 404.

```bash
git add lab_9
git commit -m "Lab 9: Angular acoustic-watch"
git push origin main
```

GitHub Pages налаштовано на публікацію з гілки `main` (Settings → Pages → Deploy from a branch → `main` / `(root)`).

Адреса застосунку: https://aniarozhanska.github.io/web-programming/lab_9/acoustic-watch/dist/acoustic-watch/browser/

**Рис. 9.** Застосунок, відкритий через GitHub Pages

![GitHub Pages](img/09_github_pages.png)

## 10. Висновок

У ході роботи створено standalone Angular-застосунок «Акустична варта» за допомогою Angular CLI. Описано модель `Sensor`, у компоненті `App` реалізовано відображення списку датчиків через `@for`, а також додавання, видалення та перемикання статусу. Поля форми зв'язані зі змінними компонента через `[(ngModel)]`, а неактивні датчики візуально виділяються CSS-класом `inactive`.

Застосунок перевірено в режимі розробки (`ng serve`), зібрано production-версію (`ng build`) і перевірено її через локальний HTTP-сервер. Після цього проєкт опубліковано на GitHub Pages.

## 11. Відповіді на контрольні питання

**1. Що таке Angular?**

Angular — це фреймворк від Google для створення односторінкових вебзастосунків (SPA) на TypeScript. Застосунок будується з компонентів, кожен з яких поєднує логіку, HTML-шаблон і стилі.

**2. Для чого потрібен Angular CLI?**

Angular CLI — це набір команд `ng` для роботи з проєктом. Вони створюють проєкт (`ng new`), запускають його для розробки (`ng serve`), збирають для публікації (`ng build`) і генерують нові частини коду. CLI бере на себе налаштування TypeScript, збірки та dev-сервера.

**3. Що робить команда ng new?**

Створює новий Angular-проєкт: папку зі структурою `src/app`, конфігураційні файли (`angular.json`, `tsconfig.json`, `package.json`) і встановлює всі потрібні npm-пакети.

**4. Для чого використовується ng serve?**

Для розробки. Команда запускає локальний dev-сервер на `http://localhost:4200`, компілює проєкт і автоматично оновлює сторінку в браузері після кожного збереження файлу.

**5. Що таке компонент Angular?**

Компонент — це будівельний блок інтерфейсу: клас TypeScript з декоратором `@Component`, до якого прив'язані HTML-шаблон і CSS-стилі. У цій роботі компонент `App` зберігає масив датчиків і методи `addSensor`, `deleteSensor`, `toggleStatus`, а шаблон `app.html` їх відображає.

**6. Що робить @for у шаблоні?**

`@for` повторює HTML-блок для кожного елемента масиву. Запис `@for (sensor of sensors; track sensor.id)` створює окрему картку для кожного датчика, а блок `@empty` показується, коли масив порожній.

**7. Для чого потрібен track sensor.id?**

За значенням `track` Angular розрізняє елементи списку. Коли масив змінюється (додавання або видалення), Angular оновлює тільки змінені картки, а не перемальовує весь список. Тому для `track` використовують унікальне значення, як-от `id`.

**8. Чим ng serve відрізняється від ng build?**

`ng serve` призначений для розробки: він тримає застосунок у пам'яті, запускає локальний сервер і перезбирає проєкт після змін. `ng build` призначений для публікації: він один раз компілює та оптимізує проєкт і записує готові статичні файли (HTML, CSS, JS) у папку `dist`.

**9. Для чого створюється папка dist?**

У `dist` лежить готова production-версія застосунку: мініфіковані HTML, CSS і JavaScript. Саме ці файли розміщують на вебсервері або GitHub Pages. Вихідний код TypeScript і `node_modules` для роботи сайту не потрібні.
