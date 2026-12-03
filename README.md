# Svidanka

Бесплатный open-source конструктор интерактивных приглашений без регистрации. Создайте страницу со своим вопросом, «убегающей» кнопкой «Нет» и вариантами времени за 30 секунд — и отправьте ссылку в Telegram.

## Возможности

- **Интерактивный конструктор (`/create`)**: настройка вопроса, до 3 вариантов даты/времени, вариантов досуга, темы оформления и поведения кнопки «Нет» (`runaway`, `shrink`, `tease`).
- **Страница для гостя (`/i/[slug]`)**: с анимацией, конфетти и выбором даты/досуга.
- **Личный дашборд автора (`/d/[adminToken]`)**: отслеживание статуса открытия, финального ответа и счётчика попыток нажать «Нет».
- **Без регистрации**: автор получает две ссылки сразу после создания — для гостя и свой приватный ключ к отчёту.

## Стек

- **Framework**: Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling**: Tailwind CSS v4, Framer Motion, Lucide Icons, `canvas-confetti`
- **Database**: PostgreSQL 15+ и Prisma 8 (`@prisma/orm-postgres`, data contract в `src/prisma/contract.prisma`)
- **Validation**: Zod

## Локальный запуск

1. Клонируйте репозиторий и установите зависимости:

```bash
git clone <url-репозитория>
cd Svidanka
npm install
```

2. Создайте файл `.env` на основе `.env.example` и укажите строку подключения к PostgreSQL (версия 15+):

```bash
cp .env.example .env
```

```env
DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"
```

3. Примените схему к базе данных и сгенерируйте контракт Prisma:

```bash
npx prisma contract emit
npx prisma db init
```

4. Запустите сервер разработки:

```bash
npm run dev
```

Приложение будет доступно по адресу `http://localhost:3000`.

## Деплой на Vercel

1. Загрузите репозиторий на GitHub (убедитесь, что `.env` не попал в коммит).
2. Создайте новый проект на [Vercel](https://vercel.com/new) и подключите репозиторий.
3. В настройках проекта (**Settings → Environment Variables**) добавьте переменную `DATABASE_URL` с вашей строкой подключения к PostgreSQL (например, Neon, Supabase или Vercel Postgres).
4. Команда сборки `npm run build` уже настроена как `prisma contract emit && next build`, поэтому контракт Prisma обновится автоматически перед сборкой Next.js.
5. Перед первым запуском в продакшене инициализируйте таблицы в удалённой БД:

```bash
npx prisma db init
```

## Лицензия

[MIT](LICENSE)
