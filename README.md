![Render](https://img.shields.io/badge/Render-Live-brightgreen?logo=render&style=for-the-badge)
![CI](https://github.com/Alexbeard1998/resume-builder/actions/workflows/ci.yml/badge.svg)

# Resume Builder

Full-stack приложение для создания, редактирования и публикации резюме с возможностью получать приглашения на собеседование, отслеживать аналитику, выбирать визуальный шаблон и управлять несколькими резюме.

🌐 **Live Demo:** https://resume-builder-alexbeard.vercel.app/

## Стек

### Frontend
- React 18 + Vite
- TypeScript
- Redux Toolkit (6 slices: auth, resume, dashboard, explore, invitations, analytics)
- React Router (lazy loading + Suspense)
- Tailwind CSS v4 (через `@theme` в CSS, без `tailwind.config.js`)
- Recharts (графики)
- Supabase Auth (Google OAuth + GitHub OAuth)
- qrcode.react (генерация QR-кодов)
- react-to-print (PDF-экспорт с поддержкой тёмной темы)
- ReadableStream

### Backend
- Node.js + Express
- Prisma ORM
- PostgreSQL (Supabase)
- JWT + refresh tokens
- bcrypt (хеширование паролей)
- Resend (отправка email)

### Инфраструктура
- Vercel (frontend)
- Render (backend)
- Supabase (database)
- GitHub Actions (CI/CD)

## Возможности

- 🔐 Авторизация (JWT + refresh tokens)
- 🔑 Вход через Google и GitHub (OAuth через Supabase Auth)
- 📝 CRUD резюме (личные данные, опыт, образование, навыки)
- 🎨 Живой предпросмотр
- 🖼️ **Три шаблона резюме** (classic / modern / minimal) — применяются в редакторе и на публичной странице
- 🌓 Тёмная и светлая тема (IBM Plex Mono, «мокрый асфальт» + аквамарин)
- 🖨️ **Экспорт в PDF** (через системную печать, с поддержкой тёмной темы и правильных отступов A4)
- 🔄 Drag & Drop для сортировки опыта
- 💾 Автосохранение (debounce 1.5 сек)
- 📢 Три статуса: черновик / по ссылке / в каталоге
- 🌐 Публичная страница резюме (`/view/:username`)
- ⭐ **Управление основным резюме** — выбор резюме, которое открывается по публичной ссылке (с авто-переназначением при удалении)
- 🔍 Каталог публичных резюме (поиск, фильтры по локации, сортировка, пагинация)
- 📱 **QR-код** на публичной странице для быстрого шаринга
- 🔄 **Экспорт/Импорт резюме в JSON** (резервная копия и перенос данных)
- 📩 Приглашения на собеседование (HR оставляет контакты и сообщение → автор получает email и видит в дашборде)
- 🔔 **In-app уведомления** — колокольчик с бейджем непрочитанных приглашений в шапке дашборда
- 📊 Аналитика (просмотры, приглашения, статистика по каждому резюме, график за 7 дней)
- 🔒 Хеширование паролей (bcrypt)
- ✅ Покрытие тестами (Vitest + RTL) — **105 тестов**
- ⚙️ **CI/CD** через GitHub Actions (проверка типов, тесты, сборка, `prisma generate`)
- ✨ **Имитация AI-генерации текста** (стриминг через SSE, умные шаблоны, `AbortController` для остановки, во)
- ↩️ **Undo/Redo** для AI-генерации (кастомный Redux middleware, горячие клавиши `Ctrl+Z` / `Ctrl+Y`)

## Скриншоты

![Дашборд](./screenshots/dashboard.png)
![Редактор](./screenshots/builder.png)
![Каталог](./screenshots/explore.png)

## ⚠️ Примечание по отправке Email (Resend)

В демонстрационных целях для отправки писем используется **Resend** на бесплатном тарифе.

**Ограничение:** Бесплатный тариф Resend (без подтверждённого домена) позволяет отправлять письма **только на тот email-адрес, который указан в аккаунте Resend**.

Если вы хотите протестировать отправку приглашения, убедитесь, что в вашем резюме указан тот же email, что и в аккаунте Resend. В противном случае письмо не будет доставлено (хотя приглашение сохранится в личном кабинете).

*Приношу извинения за это неудобство. Это ограничение демонстрационной версии, а не ошибка логики приложения. Для реального проекта достаточно добавить свой домен в Resend (или использовать Nodemailer + SMTP).*

## ⚠️ Примечание по AI-генерации

В демонстрационных целях функция «Сгенерировать AI» использует **имитацию** ответа нейросети. 

**Как это работает:** бэкенд анализирует введенный текст (или контекст резюме), выбирает подходящий шаблон из заранее заготовленных фраз (про React, API и т.д.) и отправляет его на клиент **по одному слову** через SSE-стриминг (Server-Sent Events). Это позволяет продемонстрировать работу с `ReadableStream`, `TextDecoder` и `AbortController` без затрат на реальные API-запросы к OpenAI.

*Архитектура приложения готова к интеграции с реальным AI API (например, OpenAI или Anthropic): достаточно заменить логику выбора шаблона на реальный запрос к API с поддержкой стриминга.*

## Локальный запуск

### 1. Клонировать репозиторий
```bash
git clone https://github.com/Alexbeard1998/resume-builder.git
cd resume-builder
```

### 2. Установить зависимости

Frontend:

```bash
npm install
```

Backend:

```bash
cd server
npm install
```

### 3. Настроить переменные окружения

Корень (.env.local):

```text
VITE_API_URL=http://localhost:3001/api
VITE_SUPABASE_URL=https://zyxwmmvfifyaavseqvjx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp5eHdtbXZmaWZ5YWF2c2Vxdmp4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAxNTYxNzUsImV4cCI6MjEwNTczMjE3NX0.q5ZBuLcmt6QsXtya6eqOKb84i6yb2UWDGMXuY1Qt50A
```

Сервер (server/.env):

```text
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."
JWT_SECRET="..."
REFRESH_SECRET="..."
PORT=3001
RESEND_API_KEY="re_ваш_ключ"
```

### 4. Применить миграции

```bash
cd server
npx prisma migrate dev
```

### 5. Запустить
Backend (терминал 1):

```bash
cd server
npm run dev
```
Frontend (терминал 2):

```bash
npm run dev
```
Открыть http://localhost:5173

### Тесты

```bash
npm run test:run
```

# Сборка
```
npm run build
```

### Структура проекта
```text
resume-builder/
├── .github/workflows/ci.yml      # CI: типы, тесты, сборка, prisma generate
├── src/                          # Frontend
│   ├── app/                      # Store, router, hooks, lazyPages
│   ├── components/               # UI-компоненты (Input, Button, Modal, Toast, Skeleton, QRCodeBlock)
│   ├── features/                 # Redux-слайсы + страницы по фичам
│   │   ├── auth/                 # Логин, регистрация, OAuth callback (Google, GitHub)
│   │   ├── dashboard/            # Дашборд, список резюме, приглашения, основное резюме
│   │   ├── resume/               # Редактор резюме, preview, drag&drop, шаблоны
│   │   ├── explore/              # Каталог публичных резюме
│   │   ├── public/               # Публичная страница /view/:username, QR, PDF
│   │   ├── invitations/          # Приглашения + непрочитанные
│   │   └── analytics/            # Аналитика (просмотры, графики)
│   ├── api/                      # HTTP-клиент (fetch + JWT + AbortController)
│   ├── hooks/                    # Кастомные хуки
│   ├── lib/                      # Supabase client
│   ├── utils/                    # Хелперы (withToast)
│   └── test/                     # Setup для Vitest
└── server/                       # Backend
    ├── prisma/                   # Схема БД + миграции
    ├── scripts/                  # Backfill-скрипты
    └── index.js                  # Express-сервер
```

### Лицензия
MIT
