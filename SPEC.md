# MASTER SPEC — "Saroy" Restaurant Management System (full, detailed edition)

> **How to use:** create an empty folder, save this file inside it as `SPEC.md`, open Claude Code (Opus 5.5, effort: high) in that folder and write:
> **"Read SPEC.md fully and build the whole system exactly as described. Do not ask me any questions."**
>
> Author of the project: **Firdavs Abdullayev**. This project will be presented to a teacher and to parents, so quality, polish and completeness matter more than speed. Every small detail below is intentional.

---

## Table of contents

0. Working rules for Claude Code
1. Project concept and brand
2. Tech stack (exact)
3. Full folder and file structure
4. Database — full Prisma schema
5. Order state machine and permission matrix
6. REST API — every endpoint
7. Real-time — Socket.io events and payloads
8. Points (ball) system — exact rules and code shape
9. Fake payment simulation — exact behaviour
10. Design system — tokens, typography, components, states
11. Page-by-page specification (every page, top to bottom)
12. Media plan — every photo and video, where it goes
13. Seed data — full menu, staff, tables, history
14. Notifications, sounds, toasts
15. Responsive, accessibility, performance
16. Presentation mode (for showing teacher and parents)
17. Security and validation rules
18. Testing
19. Build phases
20. Final acceptance checklist

---

## 0. Working rules for Claude Code

1. **Never ask me questions.** Every decision is in this file. If something is truly missing, pick the most sensible option, write it into `DECISIONS.md` (one line: what + why), and continue.
2. Use a task list. Work in the phases of section 19. After every phase: start the app, open it in a browser (Playwright if available), fix every error and warning, then move on.
3. This is a **working system** with 5 role panels, not a single landing page.
4. My computer: **MacBook Pro 13" 2017, Intel i5, macOS Monterey 12.7.6**:
   - **No Docker**, no PostgreSQL server. Use **SQLite** via Prisma.
   - **Node.js 20 LTS**. If `node -v` is not 20.x, write in README how to install it with `nvm`.
   - Keep everything light: compressed media, lazy-loaded pages (`React.lazy`), no huge libraries.
5. I know React, Redux Toolkit, Tailwind. I prefer **Flexbox** — use `flex` layouts everywhere; CSS Grid only for photo galleries and menu card grids.
6. Code style: clean, readable, short components (≤ 200 lines each), comments in English, all UI text in **Uzbek (Latin)**. Put all UI strings in `client/src/locales/uz.js` (one object) so they are easy to change.
7. Currency **so'm**, formatted with spaces: `45 000 so'm` (write a `formatSum()` util). Time zone **Asia/Tashkent**. Date format: `08.12.2026, 15:32`.
8. Do not leave TODOs, placeholder text ("Lorem ipsum"), broken images, or console errors. Every button must do something.
9. At the end produce: `README.md` (Uzbek), `DECISIONS.md`, `DESIGN_NOTES.md`, `CREDITS.md`, `/screenshots/*.png`.

---

## 1. Project concept and brand

- **Name:** Saroy
- **Full title:** "Saroy — restoran boshqaruv tizimi"
- **Slogan:** "Har bir taomda — saroy ta'mi"
- **Logo:** text logo — the word `SAROY` in Playfair Display, letter-spacing 0.3em, gold `#C9A24A`, with a thin gold line under it and a small 8-pointed star (Uzbek ornament style) made in SVG before the word. Make it a `<Logo />` component (sizes sm / md / lg). Also generate `favicon.svg` with the star.
- **Cuisine:** premium Uzbek national cuisine + European grill and desserts.
- **Address (fake):** Toshkent sh., Amir Temur ko'chasi, 108. **Phone:** +998 71 200 00 00. **Hours:** har kuni 10:00 – 23:00.
- **Tone of text:** warm, respectful, short sentences. Use "Siz" form.

**The 5 roles:**

| Role (code) | Uzbek name | Device it is designed for | Main job |
|---|---|---|---|
| `CUSTOMER` | Mijoz | phone + desktop | menu, cart, order, fake payment, tracking, rating |
| `WAITER` | Afitsant | phone (mobile-first) | table orders, deliver ready food, accept cash/card |
| `CHEF` | Oshpaz | tablet / TV landscape | kitchen queue, cook, mark ready, stop-list |
| `MANAGER` | Menejer | desktop | receives every order, sends to kitchen, assigns waiter, sees payments, menu, tables, staff |
| `DIRECTOR` | Direktor | desktop | analytics, points & ranking, all staff, hiring, audit |

**One sentence flow:** Mijoz buyurtma beradi → Menejer qabul qilib oshxonaga yuboradi va afitsant tayinlaydi → Oshpaz tayyorlaydi → Afitsant yetkazadi → Mijoz soxta naqd yoki karta bilan to'laydi → to'lov Menejerda ko'rinadi → xodimlarga avtomatik ball beriladi → Direktor kim yaxshi ishlayotganini ko'radi.

---

## 2. Tech stack (exact — do not replace)

**Root:** npm workspaces monorepo: `client/`, `server/`. Root scripts:
```json
{
  "scripts": {
    "dev": "concurrently -n server,client -c yellow,cyan \"npm run dev -w server\" \"npm run dev -w client\"",
    "seed": "npm run seed -w server",
    "reset": "npm run reset -w server",
    "test": "npm run test -w server",
    "build": "npm run build -w client"
  }
}
```

**client/**
- react 18, react-dom 18, vite 5, @vitejs/plugin-react
- @reduxjs/toolkit, react-redux (RTK Query for all API calls)
- react-router-dom 6
- tailwindcss 3, postcss, autoprefixer, @tailwindcss/forms
- socket.io-client 4
- framer-motion, recharts, lucide-react, react-hot-toast, dayjs (with `uz-latn` locale + timezone plugin)
- qrcode.react (QR codes), @hello-pangea/dnd (drag-and-drop kanban), clsx

**server/**
- express 4, cors, cookie-parser, helmet, morgan, express-rate-limit
- prisma + @prisma/client (SQLite)
- socket.io 4
- jsonwebtoken, bcryptjs
- zod (validation), multer (uploads), nanoid (codes/tokens), dayjs
- dev: nodemon, vitest, supertest

**Ports:** server `4000`, client `5173`. Vite proxy: `/api` → `http://localhost:4000`, `/socket.io` (ws: true), `/uploads`.

**Env (`server/.env.example`):**
```
PORT=4000
CLIENT_URL=http://localhost:5173
JWT_SECRET=change-me-very-long-random-string
DATABASE_URL="file:./dev.db"
SIMULATION_MODE=true
```

---

## 3. Full folder and file structure

Create exactly this structure (you may add small helper files, but keep the shape):

```
saroy/
├─ package.json
├─ README.md
├─ SPEC.md
├─ DECISIONS.md
├─ DESIGN_NOTES.md
├─ CREDITS.md
├─ screenshots/
├─ server/
│  ├─ package.json
│  ├─ .env.example
│  ├─ prisma/
│  │  ├─ schema.prisma
│  │  ├─ seed.js
│  │  └─ seed-data/
│  │     ├─ menu.js            # categories + dishes (section 13)
│  │     ├─ staff.js
│  │     ├─ tables.js
│  │     └─ history.js         # 60-day order generator
│  ├─ uploads/                 # CVs and uploaded dish photos (gitignored, keep .gitkeep)
│  ├─ src/
│  │  ├─ index.js              # http server + socket init
│  │  ├─ app.js                # express app, middleware, routes
│  │  ├─ config.js
│  │  ├─ db.js                 # prisma client singleton
│  │  ├─ middleware/
│  │  │  ├─ auth.js            # requireAuth (reads JWT cookie)
│  │  │  ├─ requireRole.js
│  │  │  ├─ validate.js        # zod wrapper
│  │  │  ├─ upload.js          # multer configs
│  │  │  └─ errorHandler.js
│  │  ├─ routes/
│  │  │  ├─ auth.routes.js
│  │  │  ├─ menu.routes.js
│  │  │  ├─ tables.routes.js
│  │  │  ├─ orders.routes.js
│  │  │  ├─ payments.routes.js
│  │  │  ├─ ratings.routes.js
│  │  │  ├─ staff.routes.js
│  │  │  ├─ points.routes.js
│  │  │  ├─ analytics.routes.js
│  │  │  ├─ hiring.routes.js
│  │  │  ├─ notifications.routes.js
│  │  │  ├─ audit.routes.js
│  │  │  └─ demo.routes.js     # presentation mode simulator (section 16)
│  │  ├─ controllers/          # one file per routes file
│  │  ├─ services/
│  │  │  ├─ orderService.js    # state machine, totals
│  │  │  ├─ paymentService.js  # luhn, card type, test cards
│  │  │  ├─ pointsService.js   # rules config + award functions
│  │  │  ├─ analyticsService.js
│  │  │  ├─ notificationService.js
│  │  │  ├─ auditService.js
│  │  │  └─ demoSimulator.js
│  │  ├─ socket/
│  │  │  ├─ index.js           # auth + rooms
│  │  │  └─ emit.js            # helper functions emitOrderUpdated(), ...
│  │  ├─ validators/           # zod schemas per domain
│  │  └─ utils/
│  │     ├─ money.js           # integer so'm helpers
│  │     ├─ orderCode.js       # "S-0427"
│  │     └─ httpError.js
│  └─ tests/
│     ├─ auth.test.js
│     ├─ orderFlow.test.js
│     ├─ payment.test.js
│     ├─ points.test.js
│     └─ permissions.test.js
└─ client/
   ├─ package.json
   ├─ index.html
   ├─ vite.config.js
   ├─ tailwind.config.js
   ├─ postcss.config.js
   ├─ public/
   │  ├─ favicon.svg
   │  └─ media/
   │     ├─ food/              # one webp per dish: osh-toshkent.webp ...
   │     ├─ categories/
   │     ├─ ui/                # hero posters, interior, chef, team, empty states
   │     ├─ avatars/
   │     └─ video/             # hero.mp4, menu.mp4, login.mp4, careers.mp4, director.mp4, kitchen.mp4
   └─ src/
      ├─ main.jsx
      ├─ App.jsx               # router
      ├─ app/
      │  ├─ store.js
      │  └─ api.js             # RTK Query base api (credentials: 'include')
      ├─ features/
      │  ├─ auth/      (authSlice.js, authApi.js)
      │  ├─ cart/      (cartSlice.js — persisted to localStorage, try/catch)
      │  ├─ menu/      (menuApi.js)
      │  ├─ orders/    (ordersApi.js)
      │  ├─ payments/  (paymentsApi.js)
      │  ├─ staff/     (staffApi.js)
      │  ├─ points/    (pointsApi.js)
      │  ├─ analytics/ (analyticsApi.js)
      │  ├─ hiring/    (hiringApi.js)
      │  ├─ notifications/ (notificationsSlice.js, notificationsApi.js)
      │  └─ socket/    (socketMiddleware.js — listens and invalidates RTK Query tags)
      ├─ components/
      │  ├─ ui/        Button, IconButton, Input, Select, Textarea, Badge, StatusBadge, Card,
      │  │             GlassCard, Modal, Drawer, Tabs, Table, Avatar, Skeleton, Spinner,
      │  │             EmptyState, ConfirmDialog, Stepper, Timer, StatCard, Price, Rating,
      │  │             SegmentedControl, Toggle, Tooltip, Pagination, SearchInput
      │  ├─ media/     VideoBackground, SmartImage (blur placeholder + lazy), PhotoCollage
      │  ├─ layout/    PublicLayout, StaffLayout (sidebar), WaiterLayout (bottom nav),
      │  │             KitchenLayout (top bar only), Navbar, Footer, Sidebar, BottomNav,
      │  │             NotificationBell, UserMenu, Logo, SimulationBadge
      │  ├─ menu/      DishCard, DishModal, CategoryTabs, CartDrawer, CartItem
      │  ├─ orders/    OrderCard, OrderTracker, OrderItemsList, KitchenCard, AssignWaiterSelect
      │  ├─ payment/   CashPaymentForm, CardPaymentForm, CreditCard3D, Receipt
      │  ├─ points/    Leaderboard, PointsTimeline, BadgeChip, EmployeeOfMonth
      │  ├─ charts/    RevenueLine, HourlyBar, CategoryPie, MethodDonut, TopDishesBar
      │  └─ hiring/    VacancyForm, CandidateKanban, CandidateCard, WebSearchPanel, ApplyForm
      ├─ pages/
      │  ├─ public/    HomePage, MenuPage, CartPage(mobile), MyOrdersPage, OrderDetailPage,
      │  │             ReceiptPage, ProfilePage, CareersPage, VacancyPage, AboutProjectPage,
      │  │             TableEntryPage (/stol/:token), LoginPage, RegisterPage, NotFound, Forbidden
      │  ├─ waiter/    WaiterOrders, WaiterReady, WaiterTables, WaiterNewOrder, WaiterPayment, WaiterPoints
      │  ├─ chef/      KitchenBoard, KitchenStopList, KitchenStats
      │  ├─ manager/   ManagerLive, ManagerPayments, ManagerMenu, ManagerTables, ManagerStaff,
      │  │             ManagerShiftReport
      │  └─ director/  DirectorDashboard, DirectorRanking, DirectorStaff, DirectorStaffProfile,
      │                DirectorHiring, DirectorVacancies, DirectorCandidates, DirectorAudit,
      │                PresentationPage
      ├─ hooks/        useSocket, useSound, useCountdown, useMediaQuery, useReducedMotion, useDocumentTitle
      ├─ utils/        formatSum.js, formatDate.js, statusMeta.js (label/color/icon per status), roleHome.js
      ├─ locales/uz.js
      └─ styles/index.css
```

---

## 4. Database — full Prisma schema

Write `server/prisma/schema.prisma` with this content (SQLite has no native enums → use `String` fields and validate values with zod + constants in `server/src/config.js`):

```prisma
generator client { provider = "prisma-client-js" }
datasource db { provider = "sqlite"; url = env("DATABASE_URL") }

model User {
  id           Int       @id @default(autoincrement())
  fullName     String
  phone        String    @unique
  passwordHash String
  role         String    // CUSTOMER | WAITER | CHEF | MANAGER | DIRECTOR
  avatarUrl    String?
  isActive     Boolean   @default(true)
  hiredAt      DateTime?
  createdAt    DateTime  @default(now())
  ordersAsCustomer Order[] @relation("CustomerOrders")
  ordersAsWaiter   Order[] @relation("WaiterOrders")
  ordersAsChef     Order[] @relation("ChefOrders")
  ordersAsManager  Order[] @relation("ManagerOrders")
  paymentsReceived Payment[]
  ratings          Rating[]
  pointEvents      PointEvent[] @relation("PointOwner")
  pointsGiven      PointEvent[] @relation("PointGiver")
  notifications    Notification[]
  auditLogs        AuditLog[]
}

model Category {
  id        Int        @id @default(autoincrement())
  name      String
  slug      String     @unique
  imageUrl  String
  sortOrder Int        @default(0)
  items     MenuItem[]
}

model MenuItem {
  id          Int      @id @default(autoincrement())
  categoryId  Int
  category    Category @relation(fields: [categoryId], references: [id])
  name        String
  slug        String   @unique
  description String
  price       Int      // so'm
  unit        String   @default("porsiya") // porsiya | dona | six | choynak | stakan
  weight      String?  // "350 g", "0.5 l"
  imageUrl    String
  prepMinutes Int
  isAvailable Boolean  @default(true)
  isPopular   Boolean  @default(false)
  isSpicy     Boolean  @default(false)
  isVegetarian Boolean @default(false)
  createdAt   DateTime @default(now())
  orderItems  OrderItem[]
}

model Table {
  id      Int     @id @default(autoincrement())
  number  Int     @unique
  seats   Int
  zone    String  // "Asosiy zal" | "VIP xona" | "Terrasa"
  status  String  @default("FREE") // FREE | OCCUPIED | RESERVED
  qrToken String  @unique
  orders  Order[]
}

model Order {
  id          Int      @id @default(autoincrement())
  code        String   @unique // S-0001
  type        String   // DINE_IN | TAKEAWAY
  status      String   @default("NEW")
  source      String   @default("APP") // APP | QR | WAITER | DEMO
  customerId  Int?
  customer    User?    @relation("CustomerOrders", fields: [customerId], references: [id])
  guestName   String?  // for walk-in orders created by waiter
  tableId     Int?
  table       Table?   @relation(fields: [tableId], references: [id])
  waiterId    Int?
  waiter      User?    @relation("WaiterOrders", fields: [waiterId], references: [id])
  chefId      Int?
  chef        User?    @relation("ChefOrders", fields: [chefId], references: [id])
  managerId   Int?
  manager     User?    @relation("ManagerOrders", fields: [managerId], references: [id])
  note        String?
  subtotal    Int
  serviceFee  Int      @default(0) // 10% for DINE_IN
  total       Int
  targetMinutes Int    // max prepMinutes of items + 2
  cancelReason String?
  createdAt        DateTime  @default(now())
  confirmedAt      DateTime?
  sentToKitchenAt  DateTime?
  cookingStartedAt DateTime?
  readyAt          DateTime?
  servedAt         DateTime?
  paidAt           DateTime?
  cancelledAt      DateTime?
  items       OrderItem[]
  payment     Payment?
  rating      Rating?
  pointEvents PointEvent[]
}

model OrderItem {
  id         Int      @id @default(autoincrement())
  orderId    Int
  order      Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
  menuItemId Int
  menuItem   MenuItem @relation(fields: [menuItemId], references: [id])
  quantity   Int
  unitPrice  Int
  note       String?
  itemStatus String   @default("WAITING") // WAITING | COOKING | READY
}

model Payment {
  id           Int      @id @default(autoincrement())
  orderId      Int      @unique
  order        Order    @relation(fields: [orderId], references: [id])
  method       String   // CASH | CARD
  amount       Int
  cashGiven    Int?
  change       Int?
  cardType     String?  // UZCARD | HUMO | VISA | MASTERCARD
  cardLast4    String?
  cardHolder   String?
  status       String   // SUCCESS | FAILED
  failReason   String?
  receivedById Int?
  receivedBy   User?    @relation(fields: [receivedById], references: [id])
  isSimulated  Boolean  @default(true)
  createdAt    DateTime @default(now())
}

model PaymentAttempt {   // failed card attempts are logged here (Payment stays unique per order)
  id        Int      @id @default(autoincrement())
  orderId   Int
  cardLast4 String
  status    String
  reason    String?
  createdAt DateTime @default(now())
}

model Rating {
  id           Int      @id @default(autoincrement())
  orderId      Int      @unique
  order        Order    @relation(fields: [orderId], references: [id])
  customerId   Int?
  customer     User?    @relation(fields: [customerId], references: [id])
  foodStars    Int
  serviceStars Int
  comment      String?
  createdAt    DateTime @default(now())
}

model PointEvent {
  id          Int      @id @default(autoincrement())
  userId      Int
  user        User     @relation("PointOwner", fields: [userId], references: [id])
  orderId     Int?
  order       Order?   @relation(fields: [orderId], references: [id])
  points      Int
  reason      String   // rule code, e.g. WAITER_FAST_DELIVERY, MANUAL_BONUS
  description String   // Uzbek text shown in UI
  givenById   Int?
  givenBy     User?    @relation("PointGiver", fields: [givenById], references: [id])
  createdAt   DateTime @default(now())
}

model Vacancy {
  id           Int         @id @default(autoincrement())
  title        String
  role         String      // WAITER | CHEF | MANAGER | OTHER
  salaryFrom   Int
  salaryTo     Int
  schedule     String      // "2/2, 10:00–23:00"
  description  String
  requirements String      // newline separated
  imageUrl     String
  isOpen       Boolean     @default(true)
  createdAt    DateTime    @default(now())
  candidates   Candidate[]
}

model Candidate {
  id              Int      @id @default(autoincrement())
  vacancyId       Int
  vacancy         Vacancy  @relation(fields: [vacancyId], references: [id])
  fullName        String
  phone           String
  age             Int?
  experienceYears Int      @default(0)
  about           String?
  profileUrl      String?  // link found on the web (hh.uz, LinkedIn...)
  cvFileUrl       String?
  status          String   @default("NEW") // NEW | REVIEWING | INTERVIEW | HIRED | REJECTED
  source          String   @default("SITE") // SITE | WEB_SEARCH | MANUAL
  directorNote    String?
  interviewAt     DateTime?
  hiredUserId     Int?
  createdAt       DateTime @default(now())
}

model Notification {
  id        Int      @id @default(autoincrement())
  userId    Int
  user      User     @relation(fields: [userId], references: [id])
  type      String   // ORDER | PAYMENT | POINTS | HIRING | SYSTEM
  title     String
  body      String
  link      String?
  isRead    Boolean  @default(false)
  createdAt DateTime @default(now())
}

model AuditLog {
  id        Int      @id @default(autoincrement())
  userId    Int?
  user      User?    @relation(fields: [userId], references: [id])
  action    String   // e.g. ORDER_SENT_TO_KITCHEN
  entity    String   // Order | MenuItem | User | ...
  entityId  Int?
  meta      String?  // JSON string
  createdAt DateTime @default(now())
}

model Setting {          // single row key/value for restaurant settings
  key   String @id
  value String
}
```

Settings keys to seed: `serviceFeePercent=10`, `restaurantName=Saroy`, `currency=so'm`.

---

## 5. Order state machine and permission matrix

### 5.1 Statuses, Uzbek labels, colors, icons (`utils/statusMeta.js` — same file used by server for labels)

| Code | Uzbek label | Color (badge) | lucide icon |
|---|---|---|---|
| NEW | Yangi | gold `#C9A24A` | `Sparkles` |
| CONFIRMED | Qabul qilindi | sky `#5B8DB8` | `CheckCircle2` |
| IN_KITCHEN | Oshxonada | violet `#8B6BB8` | `ChefHat` |
| COOKING | Tayyorlanmoqda | orange `#D98A3D` | `Flame` |
| READY | Tayyor | green `#4F8A5B` (pulsing) | `BellRing` |
| SERVED | Yetkazildi | teal `#3D8C8C` | `HandPlatter` |
| PAID | To'landi | emerald `#2F7A4F` | `BadgeCheck` |
| CANCELLED | Bekor qilindi | terracotta `#C4553A` | `XCircle` |

### 5.2 Allowed transitions (server `orderService.js`, anything else → HTTP 400 "Bu holatga o'tkazib bo'lmaydi")

| From → To | Who can do it | Endpoint |
|---|---|---|
| — → NEW | CUSTOMER, WAITER, (DEMO) | `POST /api/orders` |
| NEW → IN_KITCHEN (sets confirmedAt + sentToKitchenAt, waiterId, managerId) | MANAGER, DIRECTOR | `POST /api/orders/:id/send-to-kitchen` |
| IN_KITCHEN → COOKING (sets chefId) | CHEF | `POST /api/orders/:id/start-cooking` |
| COOKING → READY (all items READY) | CHEF (same chef or any chef) | `POST /api/orders/:id/ready` |
| READY → SERVED | assigned WAITER, MANAGER | `POST /api/orders/:id/served` |
| SERVED → PAID (or READY/COOKING → PAID only via prepaid card, then status continues but `paidAt` set) | via payment endpoints | `POST /api/payments/...` |
| NEW / CONFIRMED / IN_KITCHEN → CANCELLED (reason required, min 5 chars) | MANAGER, DIRECTOR; CUSTOMER only while NEW | `POST /api/orders/:id/cancel` |

**Prepaid rule:** a customer may pay by card at any time before SERVED ("Oldindan to'lash"). Then `paidAt` is set and payment exists, but the status still goes through COOKING → READY → SERVED; when SERVED and already paid → server automatically sets status `PAID`. A cash payment is only possible at SERVED.

**Table rule:** order with table created → table `OCCUPIED`. When status becomes PAID or CANCELLED and the table has no other active orders → `FREE`.

**Totals rule:** server recalculates: `subtotal = Σ(unitPrice × qty)` using current DB prices; `serviceFee = round(subtotal × 10 / 100, to 100 so'm)` for DINE_IN, 0 for TAKEAWAY; `total = subtotal + serviceFee`. Client prices are ignored.

**Order code:** `S-` + 4-digit zero-padded incrementing number (S-0001…). History orders from seed use numbers first, so live orders continue after them.

**Unavailable items:** if a dish is `isAvailable=false`, creating an order with it → 400 "«{name}» hozir mavjud emas".

### 5.3 Permission matrix (pages)

| Page group | CUSTOMER | WAITER | CHEF | MANAGER | DIRECTOR |
|---|---|---|---|---|---|
| Public site, menu, careers | ✔ | ✔ | ✔ | ✔ | ✔ |
| /buyurtmalarim, /profil | ✔ | – | – | – | – |
| /afitsant/* | – | ✔ | – | – | – |
| /oshxona/* | – | – | ✔ | – | – |
| /menejer/* | – | – | – | ✔ | ✔ (read + act) |
| /direktor/* | – | – | – | – | ✔ |

Wrong role → `/ruxsat-yoq` page (photo of a closed restaurant door, text "Bu sahifaga ruxsatingiz yo'q", button "Bosh sahifaga qaytish"). Not logged in → redirect to `/kirish?keyin=<path>`.

---

## 6. REST API — every endpoint

All responses JSON. Errors: `{ "error": { "code": "VALIDATION", "message": "Uzbek text", "fields": {...} } }`. Auth via httpOnly cookie `saroy_token` (7 days, sameSite=lax). Lists support `?page=&limit=` where noted and return `{ items, total, page, pages }`.

**Auth**
| Method | Path | Roles | Notes |
|---|---|---|---|
| POST | /api/auth/register | public | `{fullName, phone, password}` → creates CUSTOMER, logs in |
| POST | /api/auth/login | public | `{phone, password}`; rate limit 10/min per IP |
| POST | /api/auth/logout | any | clears cookie |
| GET | /api/auth/me | any | current user |
| PATCH | /api/auth/me | any | update fullName, avatar |
| POST | /api/auth/change-password | any | `{oldPassword, newPassword}` |

**Menu**
| GET | /api/categories | public | sorted, with item counts |
| GET | /api/menu | public | `?category=slug&search=&popular=1` (customers see only available; staff see all with flag) |
| GET | /api/menu/:slug | public | |
| POST | /api/menu | MANAGER, DIRECTOR | multipart or JSON (imageUrl) |
| PATCH | /api/menu/:id | MANAGER, DIRECTOR | |
| PATCH | /api/menu/:id/availability | CHEF, MANAGER, DIRECTOR | `{isAvailable}` → emits `menu:updated` |
| DELETE | /api/menu/:id | MANAGER, DIRECTOR | soft: only if never ordered, else 409 "Bu taom buyurtmalarda bor — o'rniga mavjud emas qiling" |
| POST/PATCH/DELETE | /api/categories(/:id) | MANAGER, DIRECTOR | |

**Tables**
| GET | /api/tables | WAITER, MANAGER, DIRECTOR | with active order summary |
| GET | /api/tables/by-token/:token | public | `{id, number, zone, seats}` |
| POST/PATCH/DELETE | /api/tables(/:id) | MANAGER, DIRECTOR | |
| PATCH | /api/tables/:id/status | WAITER, MANAGER | |

**Orders**
| POST | /api/orders | CUSTOMER, WAITER | `{type, tableId?, items:[{menuItemId, quantity, note?}], note?, guestName?}` |
| GET | /api/orders/my | CUSTOMER | own orders, newest first |
| GET | /api/orders/active | WAITER, CHEF, MANAGER, DIRECTOR | not PAID/CANCELLED; waiter → only assigned + READY of all? → **only assigned**; chef → IN_KITCHEN, COOKING, READY(last 15 min) |
| GET | /api/orders | MANAGER, DIRECTOR | filters: status, date range, waiterId, chefId, paginated |
| GET | /api/orders/:id | owner customer, staff | full detail incl. items, payment, rating, timeline |
| PATCH | /api/orders/:id/items | MANAGER (only NEW) | replace items, recalc |
| POST | /api/orders/:id/send-to-kitchen | MANAGER, DIRECTOR | `{waiterId}` required |
| POST | /api/orders/:id/reassign-waiter | MANAGER, DIRECTOR | `{waiterId}` |
| POST | /api/orders/:id/start-cooking | CHEF | |
| PATCH | /api/orders/:id/items/:itemId/status | CHEF | `{itemStatus}` |
| POST | /api/orders/:id/ready | CHEF | 400 if some items not READY → auto-mark all READY when pressed (confirm on client) |
| POST | /api/orders/:id/served | WAITER (assigned), MANAGER | |
| POST | /api/orders/:id/cancel | see 5.2 | `{reason}` |

**Payments**
| POST | /api/payments/cash | WAITER (assigned), MANAGER | `{orderId, cashGiven}` |
| POST | /api/payments/card | CUSTOMER (own order), WAITER, MANAGER | `{orderId, cardNumber, holder, expMonth, expYear, cvv}` → returns success or 402 with reason |
| GET | /api/payments | MANAGER, DIRECTOR | `?from&to&method`, paginated, plus `summary:{cash, card, total, count}` |
| GET | /api/payments/export.csv | MANAGER, DIRECTOR | CSV with UTF-8 BOM so Excel shows Uzbek letters |
| GET | /api/orders/:id/receipt | owner, staff | receipt data |

**Ratings**
| POST | /api/ratings | CUSTOMER (own PAID order, once) | `{orderId, foodStars, serviceStars, comment?}` |
| GET | /api/ratings/public | public | last 12 with comment ≥ 4★ for homepage |

**Staff**
| GET | /api/staff | MANAGER (waiters+chefs), DIRECTOR (all) | with today's points & active orders |
| POST | /api/staff | MANAGER (WAITER/CHEF only), DIRECTOR (any staff role) | returns temporary password once |
| PATCH | /api/staff/:id | same | name, phone, role(DIRECTOR only), isActive |
| POST | /api/staff/:id/reset-password | DIRECTOR | |
| GET | /api/staff/:id/profile | DIRECTOR | stats, points history, orders |

**Points**
| GET | /api/points/leaderboard | DIRECTOR (all), staff (own role, top 10 + self) | `?period=today|week|month|all&role=` |
| GET | /api/points/me | WAITER, CHEF, MANAGER | total, rank, history |
| GET | /api/points/user/:id | DIRECTOR | |
| POST | /api/points/manual | DIRECTOR | `{userId, points(±1..50), type: BONUS|PENALTY, reason(min 5)}` |
| GET | /api/points/employee-of-month | DIRECTOR | |
| GET | /api/points/rules | DIRECTOR | the rules config (shown as a table in UI) |

**Analytics** (DIRECTOR; MANAGER gets shift-report only)
| GET | /api/analytics/overview | `?period` → KPIs with % change vs previous period |
| GET | /api/analytics/revenue-by-day | `?days=30` |
| GET | /api/analytics/revenue-by-hour | |
| GET | /api/analytics/by-category | |
| GET | /api/analytics/payment-methods | |
| GET | /api/analytics/top-dishes | `?limit=10` |
| GET | /api/analytics/speed | avg cooking, avg delivery, avg dispatch per day |
| GET | /api/analytics/shift-report | MANAGER, DIRECTOR — today |

**Hiring**
| GET | /api/vacancies | public (open only) / DIRECTOR (all) |
| GET | /api/vacancies/:id | public |
| POST/PATCH/DELETE | /api/vacancies(/:id) | DIRECTOR |
| POST | /api/vacancies/:id/apply | public, multipart (cv: PDF ≤ 5 MB) → Candidate SITE, rate-limited 5/hour/IP |
| GET | /api/candidates | DIRECTOR `?vacancyId&status` |
| POST | /api/candidates | DIRECTOR (manual / web-search add) |
| PATCH | /api/candidates/:id | DIRECTOR (status, note, interviewAt) |
| POST | /api/candidates/:id/hire | DIRECTOR → creates User, returns temp password |
| GET | /api/vacancies/:id/search-links | DIRECTOR `?city=Toshkent` → list of `{site, label, url}` |

**Notifications / Audit / Demo**
| GET | /api/notifications | any staff/customer | last 50 |
| POST | /api/notifications/read-all | any | |
| PATCH | /api/notifications/:id/read | any | |
| GET | /api/audit | DIRECTOR `?action&userId&from&to` paginated |
| POST | /api/demo/start | DIRECTOR | starts simulator (section 16) |
| POST | /api/demo/stop | DIRECTOR | |
| GET | /api/demo/status | DIRECTOR | |
| POST | /api/demo/reset | DIRECTOR | re-runs seed (confirmation required on client) |

---

## 7. Real-time — Socket.io events and payloads

- Client connects with cookie (withCredentials). Server reads JWT from the handshake cookie; unauthenticated sockets join only `public`.
- On connect: join `user:<id>`, `role:<ROLE>`; customers join `order:<id>` for each of their active orders (and when they create one).
- **Client socketMiddleware** maps events to RTK Query `invalidateTags` (Orders, Payments, Points, Menu, Tables, Notifications) + toast + sound. Show a small connection dot in the header: green "Onlayn", orange "Ulanmoqda…", red "Aloqa yo'q".

| Event | Sent to | Payload |
|---|---|---|
| `order:new` | role:MANAGER, role:DIRECTOR | `{order}` (full order summary) |
| `order:updated` | role:MANAGER, role:DIRECTOR, role:CHEF (if kitchen-relevant), user:<waiterId>, order:<id> | `{order, prevStatus, by:{id,name,role}}` |
| `order:ready` | user:<waiterId>, role:MANAGER | `{orderId, code, tableNumber}` |
| `order:cancelled` | same as updated | `{orderId, code, reason}` |
| `payment:new` | role:MANAGER, role:DIRECTOR, order:<id> | `{payment, orderCode}` |
| `points:new` | user:<userId>, role:DIRECTOR | `{userId, points, description}` |
| `menu:updated` | public, all | `{menuItemId, isAvailable}` |
| `table:updated` | role:WAITER, role:MANAGER | `{table}` |
| `notification:new` | user:<id> | `{notification}` |
| `candidate:new` | role:DIRECTOR | `{candidate}` |
| `demo:status` | role:DIRECTOR | `{running, ordersCreated}` |

---

## 8. Points (ball) system — exact rules

`server/src/services/pointsService.js` exports one config object and award functions. All values live in that object.

```js
export const POINT_RULES = {
  WAITER_FAST_DELIVERY:   { role: 'WAITER',  points: +10, label: "Tez yetkazdi (3 daqiqagacha)" },
  WAITER_OK_DELIVERY:     { role: 'WAITER',  points: +5,  label: "Yetkazdi (3–7 daqiqa)" },
  WAITER_LATE_DELIVERY:   { role: 'WAITER',  points: -5,  label: "Kech yetkazdi (7 daqiqadan ko'p)" },
  WAITER_RATING_5:        { role: 'WAITER',  points: +8,  label: "Xizmatga 5★ baho" },
  WAITER_RATING_4:        { role: 'WAITER',  points: +4,  label: "Xizmatga 4★ baho" },
  WAITER_RATING_LOW:      { role: 'WAITER',  points: -8,  label: "Xizmatga past baho (1–2★)" },
  WAITER_PAYMENT:         { role: 'WAITER',  points: +2,  label: "To'lov qabul qildi" },
  WAITER_WALKIN_ORDER:    { role: 'WAITER',  points: +3,  label: "Stol uchun buyurtma ochdi" },

  CHEF_EARLY:             { role: 'CHEF',    points: +10, label: "Belgilangan vaqtdan oldin tayyorladi" },
  CHEF_SLIGHTLY_LATE:     { role: 'CHEF',    points: +4,  label: "Biroz kechikdi (20% gacha)" },
  CHEF_LATE:              { role: 'CHEF',    points: -6,  label: "Kechikdi (20% dan ko'p)" },
  CHEF_RATING_5:          { role: 'CHEF',    points: +8,  label: "Taomga 5★ baho" },
  CHEF_RATING_4:          { role: 'CHEF',    points: +4,  label: "Taomga 4★ baho" },
  CHEF_RATING_LOW:        { role: 'CHEF',    points: -8,  label: "Taomga past baho (1–2★)" },

  MANAGER_FAST_DISPATCH:  { role: 'MANAGER', points: +5,  label: "Buyurtmani 2 daqiqada oshxonaga yubordi" },
  MANAGER_SLOW_DISPATCH:  { role: 'MANAGER', points: -4,  label: "Buyurtmani 5 daqiqadan kech yubordi" },
  MANAGER_ORDER_PAID:     { role: 'MANAGER', points: +1,  label: "Smenadagi buyurtma to'landi" },
  MANAGER_LATE_CANCEL:    { role: 'MANAGER', points: -3,  label: "Oshxonaga yuborilgandan keyin bekor qilindi" },

  MANUAL_BONUS:           { role: '*',       points: null, label: "Direktor rag'bati" },
  MANUAL_PENALTY:         { role: '*',       points: null, label: "Direktor jarimasi" },
};
```

**When they fire:**
- On SERVED: delivery time = `servedAt − readyAt` → one of the WAITER delivery rules.
- On READY: cooking time = `readyAt − cookingStartedAt` vs `targetMinutes` → CHEF rule.
- On IN_KITCHEN: dispatch time = `sentToKitchenAt − createdAt` → MANAGER rule (2–5 min = 0 points, no event).
- On payment SUCCESS: WAITER_PAYMENT (if received by waiter), MANAGER_ORDER_PAID (to order.managerId).
- On rating: waiter rules from `serviceStars`, chef rules from `foodStars` (3★ = 0).
- On cancel after IN_KITCHEN: MANAGER_LATE_CANCEL to the canceller if manager.
- Each award: create PointEvent, emit `points:new`, create Notification for the user ("+10 ball: Tez yetkazdi — S-0427").

**Badges (computed, not stored)** for the selected month:
- **"Chaqqon"** (`Zap` icon) — lowest average time in role (min 10 orders).
- **"Mijozlar sevimlisi"** (`Heart`) — highest average rating in role (min 5 ratings).
- **"Temir intizom"** (`ShieldCheck`) — 0 negative events this month and ≥ 20 orders.
- **"Oyning eng yaxshi xodimi"** (`Crown`) — highest points overall this month.

**Levels** (shown under staff name, by all-time points): 0–199 "Yangi", 200–599 "Tajribali", 600–1199 "Usta", 1200+ "Saroy afsonasi". Show a progress bar to the next level.

---

## 9. Fake payment simulation — exact behaviour

- Global `SimulationBadge`: small yellow pill fixed on every payment screen and on the receipt: **"Test rejimi — haqiqiy pul yechilmaydi"**. Also in the footer of the whole site: "Bu o'quv loyihasi. To'lovlar simulyatsiya qilinadi."
- **Never** call any real payment API. Never store the full card number or CVV anywhere (not in DB, not in logs — mask in morgan).

**Cash (Naqd)** — `CashPaymentForm` (waiter phone screen):
1. Shows big total `128 700 so'm`.
2. Quick buttons with common bills: `130 000`, `150 000`, `200 000`, "Aniq summa".
3. Input "Mijoz bergan summa". Live line: "Qaytim: 1 300 so'm" (green) or "Yetarli emas: 8 700 so'm" (red, button disabled).
4. "To'lovni tasdiqlash" → ConfirmDialog → success animation (checkmark draws itself) → receipt.

**Card (Karta)** — `CardPaymentForm` + `CreditCard3D`:
1. Left: 3D card preview (gradient by card type: Uzcard blue-teal, Humo dark green-gold, Visa navy, Mastercard black-orange, unknown dark gray). Card shows typed number live, holder name uppercase, expiry. When the CVV field is focused the card **flips** (rotateY 180°) to show the back with magnetic strip and CVV.
2. Right: form fields:
   - "Karta raqami" — auto spaces every 4 digits, max 16 digits, numeric keyboard on mobile (`inputMode="numeric"`).
   - "Karta egasi" — Latin letters, auto uppercase.
   - "Amal qilish muddati" — `MM/YY`, auto slash.
   - "CVV" — 3 digits, masked.
3. Card type detection by prefix: `8600` → UZCARD, `9860` → HUMO, `4` → VISA, `51–55` or `2221–2720` → MASTERCARD. Show as a text badge on the card (no real brand logos).
4. Validation (client + server, same rules): 16 digits, **Luhn check** ("Karta raqami noto'g'ri"), expiry not in the past ("Karta muddati o'tgan"), CVV 3 digits.
5. Submit → button shows spinner "To'lov amalga oshirilmoqda…", random delay 1.5–2.5 s (server side `setTimeout`), then result.
6. **Test cards** (hint box under the form, click a row to auto-fill):

| Card | Result |
|---|---|
| `8600 0000 0000 0007` | Muvaffaqiyatli (Uzcard) |
| `9860 0000 0000 0005` | Muvaffaqiyatli (Humo) |
| `4242 4242 4242 4242` | Muvaffaqiyatli (Visa) |
| `5555 5555 5555 4444` | Muvaffaqiyatli (Mastercard) |
| `4000 0000 0000 0002` | Rad etildi — "Kartada mablag' yetarli emas" |
| `4000 0000 0000 0069` | Rad etildi — "Karta bloklangan" |

   Any other Luhn-valid number → success. Make sure each listed number really passes Luhn (verify in a test; if one does not, replace its last digit and update this table in DECISIONS.md).
7. Failure → card shakes, red message, attempt saved in `PaymentAttempt`, user can retry.
8. Success → order `paidAt`, Payment row, emit `payment:new`, confetti-free elegant success screen (gold check + "To'lov qabul qilindi"), then Receipt.

**Receipt (`Receipt` component, page `/chek/:orderId`)**:
- Width 380px centered, white paper look with zig-zag bottom edge (CSS mask), monospace numbers.
- Content: Logo, address, phone, "Chek №" = order code, date/time, table / "Olib ketish", waiter name, chef name, list (name × qty ……… sum), Subtotal, Xizmat haqi 10%, **JAMI**, To'lov usuli (Naqd: berildi / qaytim; Karta: UZCARD •••• 0007), QR code linking to `/buyurtma/:id`, "Rahmat! Yana kutib qolamiz.", the simulation note.
- Buttons: "Chop etish" (`window.print()`, print CSS hides everything else), "Bosh sahifa".

---

## 10. Design system

**First:** use web search to study 6–8 real premium restaurant sites and 3–4 restaurant POS / kitchen display dashboards (Dribbble, Behance, Awwwards — e.g. "fine dining website", "restaurant POS dashboard", "kitchen display system UI"). Write 10–15 concrete takeaways into `DESIGN_NOTES.md` (layout ideas, typography, how photos are cropped, how KDS cards show timers). Then follow the tokens below.

### 10.1 Colors (`tailwind.config.js` → `theme.extend.colors`)
```js
saroy: {
  black:   '#0F0E0D', // page background (dark)
  coal:    '#1C1612', // cards
  wood:    '#2A211B', // raised surfaces, inputs
  line:    '#3A2F27', // borders
  gold:    '#C9A24A', // primary accent
  goldLt:  '#E3C77F', // hover
  goldDk:  '#9E7C2F', // pressed
  cream:   '#F5EFE6', // main text on dark
  muted:   '#B3A898', // secondary text
  terra:   '#C4553A', // danger / late
  olive:   '#4F8A5B', // success / ready
  amber:   '#D98A3D', // warning / cooking
  paper:   '#FBF8F2', // receipt, light sections
}
```
Contrast: body text cream on black/coal must pass WCAG AA (it does); never put muted text on photos without an overlay.

### 10.2 Typography
- Headings: **Playfair Display** (600, 700). Body/UI: **Inter** (400, 500, 600). Numbers in dashboards: Inter with `font-variant-numeric: tabular-nums`.
- Scale: `display 64/72` (hero, desktop) → `44/52` mobile; `h1 40/48`; `h2 32/40`; `h3 24/32`; `h4 20/28`; body `16/26`; small `14/20`; caption `12/16`, uppercase captions letter-spacing `0.12em`.
- Load fonts with `<link rel="preconnect">` + `display=swap`.

### 10.3 Spacing, radius, shadows, motion
- Spacing on 4px grid; page side padding 16px (mobile) / 32px (tablet) / 64px (desktop); max content width 1280px.
- Radius: inputs/buttons `12px`, cards `20px` (`rounded-[20px]`), modals `24px`, pills `9999px`.
- Shadows: `card: 0 10px 30px -10px rgba(0,0,0,.6)`, `gold-glow: 0 0 0 1px rgba(201,162,74,.35), 0 8px 30px -8px rgba(201,162,74,.35)`.
- Glass: `bg-saroy-coal/60 backdrop-blur-xl border border-white/10`.
- Ornament: a subtle repeating Uzbek geometric pattern (inline SVG, 4% opacity gold) used as section dividers and on the staff sidebar background.
- Motion (framer-motion): page transition fade + 8px rise 250 ms; cards stagger 40 ms; status change: card moves between columns with `layout` animation; KPI numbers count up 800 ms; hover on dish photo scale 1.06 over 500 ms. Respect `prefers-reduced-motion` (disable all except opacity).

### 10.4 Components — required variants and states
- **Button:** variants `primary` (gold bg, black text), `secondary` (transparent, gold border), `ghost`, `danger` (terra), `success` (olive); sizes `sm 36px`, `md 44px`, `lg 52px`, `xl 64px` (waiter/chef); states hover, active (scale .98), focus-visible ring gold 2px, disabled (40% opacity), loading (spinner replaces icon, text stays).
- **Input/Select/Textarea:** label above, helper text below, error state (terra border + message + `aria-invalid`), left icon optional.
- **StatusBadge:** from `statusMeta`, dot + label; READY pulses.
- **OrderCard:** header (code, type icon, table "5-stol" / "Olib ketish", time since creation "3 daq oldin"), items list (qty × name, notes in amber italic), footer (total, waiter avatar, action buttons). Late cards get a terra left border 4px.
- **KitchenCard:** big text (items 20px), timer top-right `MM:SS`: normal cream → amber at ≥ 80% of target → terra + slow blink when late; buttons xl.
- **Timer / useCountdown:** server time offset correction (server sends `serverNow` in `/api/auth/me`).
- **StatCard:** icon in gold circle, label, big number, trend chip (`+12%` olive / `−5%` terra) "o'tgan davrga nisbatan".
- **Skeleton** loaders for every list/table/chart (no blank screens). **EmptyState** with photo + title + text + optional button. **Error state**: "Nimadir xato ketdi" + "Qayta urinish" button.
- **Modal/Drawer:** focus trap, Esc closes, click outside closes (except payment & confirm dialogs).
- **Toasts** (react-hot-toast) bottom-right on desktop, top-center on mobile, dark style with gold icon.

---

## 11. Page-by-page specification

For every page: set `document.title` as "<Page> · Saroy", show Skeleton while loading, EmptyState when no data, and error state on failure.

### 11.1 Public layout
- **Navbar** (transparent over hero, becomes `bg-saroy-black/80 backdrop-blur` after 40px scroll): Logo left; links center "Bosh sahifa", "Menyu", "Biz haqimizda", "Ish o'rinlari"; right: cart icon with count bubble (gold), "Kirish" button or user avatar menu ("Buyurtmalarim", "Profil", "Chiqish"; staff see "Mening panelim"). Mobile: hamburger → full-screen menu with background photo.
- **Footer** (4 columns on desktop, stacked on mobile): Logo + slogan + short text; "Sahifalar" links; "Aloqa" (address, phone, hours); "Bizni kuzating" (text links Instagram / Telegram — `#` placeholders allowed here only, mark `aria-disabled`); bottom line: "© 2026 Saroy. Loyiha muallifi: Firdavs Abdullayev" + simulation note + link "Loyiha haqida".

### 11.2 Home `/`
Top to bottom:
1. **Hero** (100vh): `VideoBackground` hero.mp4, gradient overlay `from-black/80 via-black/40 to-black/80`; centered: small caption "TOSHKENT · 2026", the star ornament, H1 "Saroy", slogan, two buttons "Menyuni ko'rish" (primary → /menyu) and "Stolni QR orqali ochish" (secondary → scroll to "Qanday ishlaydi"); bottom: animated scroll indicator; bottom-left small info "Har kuni 10:00 – 23:00".
2. **Stats strip**: 4 numbers counting up (from DB): "Taomlar soni", "Bugungi buyurtmalar", "O'rtacha baho", "Yillik tajriba: 12".
3. **Mashhur taomlar**: section title + "Barchasi →" link; horizontal scroll (mobile) / 4-column grid (desktop) of `DishCard` for `isPopular` items.
4. **Biz haqimizda**: left photo collage (3 photos: interior, plov kazan, team), right text (3 short paragraphs about tradition, tandir, fresh products) + signature "Bosh oshpaz — Rustam Karimov".
5. **Qanday ishlaydi** (explains the system — important for the presentation): 5 steps horizontally with real photos in circles: "Buyurtma berasiz" → "Menejer qabul qiladi" → "Oshpaz tayyorlaydi" → "Afitsant olib keladi" → "Naqd yoki karta bilan to'laysiz". Connecting gold dashed line, animated on scroll.
6. **Oshxonamiz** — full-width video strip (kitchen.mp4, 50vh) with quote overlay "Olov, qozon va mehr — bizning sirimiz".
7. **Kategoriyalar**: 7 big photo tiles with name overlay → /menyu?kategoriya=slug.
8. **Mijozlar fikri**: carousel of ratings (stars, comment, name initial avatar, date).
9. **Bizda ishlang** banner: team photo background, text "Jamoamizga qo'shiling", button → /ish-orinlari.
10. **Manzil**: left info card (address, phone, hours, "Yo'nalish olish" → Google Maps search link), right a stylized static map image or photo of the street at night.
11. Footer.

### 11.3 Menu `/menyu`
1. Header 45vh with menu.mp4 background, title "Menyu", breadcrumb "Bosh sahifa / Menyu".
2. Sticky bar (under navbar): `CategoryTabs` (photo thumbnail + name, horizontally scrollable, active = gold underline), `SearchInput` "Taom qidirish…", sort `SegmentedControl` "Mashhur / Arzon / Qimmat", filter chips "Achchiq", "Vegetarian". URL keeps state (`?kategoriya=&q=&saralash=`).
3. If opened via QR (table selected): gold info bar "Siz 5-stoldasiz · Asosiy zal" with "O'zgartirish".
4. Grid of `DishCard`: photo 4:3 with `SmartImage` (blur-up), badges top-left ("Mashhur", "Achchiq" with flame, "Vegetarian" leaf), prep time chip top-right ("~20 daq"), name (Playfair 20), description 2 lines clamp, weight/unit muted, price gold, button "Savatga" → becomes quantity stepper `− 2 +` when in cart. Unavailable dish: grayscale photo + "Hozir mavjud emas" ribbon, button disabled.
5. Click photo/name → `DishModal`: big photo (16:10), name, full description, weight, prep time, tags, quantity stepper, note textarea ("Masalan: piyozsiz"), price × qty, "Savatga qo'shish". Also "Bu bilan birga buyurtma qilishadi" — 3 small suggestions from the same order history (top co-ordered dishes; simple query).
6. Floating cart button (mobile, bottom) "Savat · 3 ta · 96 000 so'm".
7. Empty search → EmptyState with photo of an empty plate "Hech narsa topilmadi".

### 11.4 Cart (`CartDrawer` desktop right side 440px; `/savat` page on mobile)
- List of `CartItem` (thumbnail, name, note, stepper, line total, remove ×).
- Order type `SegmentedControl`: "Restoranda" / "Olib ketish".
- If "Restoranda": table select (dropdown of FREE + current QR table, grouped by zone); if logged-out user → "Buyurtma berish uchun tizimga kiring" with login button (cart is preserved).
- General note textarea.
- Summary: Taomlar, Xizmat haqi (10%) (only restoranda), **Jami**.
- Button "Buyurtma berish" → creates order → success screen with code big "S-0427" and "Buyurtmangiz menejerga yuborildi" → redirect to `/buyurtma/:id`.
- Empty cart → EmptyState photo + "Savat bo'sh" + "Menyuga o'tish".

### 11.5 Order detail / tracker `/buyurtma/:id` (customer)
- Top: code, created time, table, status badge.
- **OrderTracker** — vertical stepper on mobile, horizontal on desktop: 6 steps (Qabul qilindi, Oshxonada, Tayyorlanmoqda, Tayyor, Yetkazildi, To'landi), each with icon, time when completed, current step animated (pulsing ring). While COOKING: progress bar + "Taxminan 12 daqiqa qoldi".
- Who serves you: waiter avatar + name ("Sizga Javohir xizmat ko'rsatadi"), chef name when cooking.
- Items list + totals.
- Actions: "Bekor qilish" (only NEW, ConfirmDialog with reason), "Karta bilan oldindan to'lash" (until SERVED), "To'lash" (at SERVED: choose "Karta bilan" or "Naqd — afitsantni chaqirish" which sends a notification to the waiter "5-stol naqd to'lamoqchi").
- After PAID: receipt link + **rating form**: two star rows "Taom sifati", "Xizmat", comment, "Yuborish" → thank-you state.

### 11.6 My orders `/buyurtmalarim`
Tabs "Faol" / "Tarix". Cards: code, date, status, first 3 items thumbnails, total, button "Batafsil". History card has "Qayta buyurtma" (adds same items to cart).

### 11.7 Profile `/profil`
Avatar (initials if none), name, phone, change name, change password, stats: "Jami buyurtmalar", "Sevimli taom" (most ordered), "Jami sarflangan".

### 11.8 Table entry `/stol/:token`
Validates token → saves table to cart state → shows welcome screen 2 s (photo of a set table, "Xush kelibsiz! Siz 5-stoldasiz") → redirects to /menyu. Invalid → "QR kod yaroqsiz".

### 11.9 Login `/kirish` and Register `/royxatdan-otish`
- Split screen: left 55% `VideoBackground` login.mp4 with big quote and logo; right form card.
- Login: phone input with `+998` mask (`+998 90 123 45 67`), password with show/hide eye, "Kirish" button, link to register.
- **"Demo kirish"** box below: 5 role buttons with icons (Direktor, Menejer, Oshpaz, Afitsant, Mijoz) — one click fills and submits. (Important for the presentation.)
- Errors: "Telefon yoki parol noto'g'ri", rate-limit message "Juda ko'p urinish. 1 daqiqadan keyin qayta urinib ko'ring".
- Register: full name, phone, password (min 6) + confirm, checkbox "Bu o'quv loyihasi ekanini tushunaman".
- Mobile: video becomes a 30vh top banner.

### 11.10 Careers `/ish-orinlari` and `/ish-orinlari/:id`
- Header with careers.mp4, title "Saroy jamoasiga qo'shiling", subtitle.
- "Nega aynan biz?" — 4 benefit cards with photos (Barqaror maosh, Bepul ovqat, Ball va mukofotlar tizimi, O'sish imkoniyati).
- Vacancy cards (photo, title, salary "4 000 000 – 6 000 000 so'm", schedule, "Batafsil").
- Vacancy page: description, requirements list (gold check icons), `ApplyForm` (name, phone, age, experience, about, CV PDF drag-and-drop with file name + size, validation), success screen "Arizangiz qabul qilindi! Tez orada siz bilan bog'lanamiz."

### 11.11 About project `/loyiha-haqida`
For the teacher/parents: author (Firdavs Abdullayev, Mars IT School frontend student), what the system does, roles diagram (5 role cards connected by arrows, SVG), tech stack chips (React, Redux Toolkit, Tailwind, Node.js, Express, Socket.io, Prisma, SQLite), key features list, "Demo hisoblar" table, link "Taqdimot rejimi" (director only).

### 11.12 Staff layout (Manager & Director)
- Left sidebar 264px (collapsible to 76px icons): Logo, role chip ("Menejer" / "Direktor"), nav items with icons and live count badges (e.g. "Jonli buyurtmalar 3"), ornament background, bottom: user card + "Chiqish".
- Top bar: page title, date/time live clock (Tashkent), connection dot, `NotificationBell` (dropdown list, unread count, "Hammasini o'qilgan qilish"), user menu.
- Tablet: sidebar becomes a drawer.

### 11.13 Waiter panel `/afitsant` (mobile-first, `WaiterLayout` with bottom nav 5 items)
Bottom nav: "Buyurtmalar", "Tayyor" (badge, pulses when > 0), "Stollar", "Yangi" (center, big gold round button +), "Ballarim".
- **Buyurtmalar** (`/afitsant`): greeting "Xayrli kun, Javohir" + today's mini stats (Yetkazildi 12 · Ball +64). List of assigned active orders as cards sorted by status priority (READY first, then SERVED-unpaid, then others). Card actions: READY → "Yetkazildi" (xl, green); SERVED → "To'lov qabul qilish".
- **Tayyor** (`/afitsant/tayyor`): only READY orders assigned to me, big cards with table number in huge font, time since ready (turns red after 7 min — the late threshold), "Yetkazildi".
- **Stollar** (`/afitsant/stollar`): zone tabs (Asosiy zal, VIP xona, Terrasa); tables as rounded squares (size by seats) colored FREE olive / OCCUPIED amber / RESERVED muted; tap → bottom sheet with the active order or "Buyurtma ochish".
- **Yangi buyurtma** (`/afitsant/yangi`): step 1 choose table (grid), optional guest name; step 2 fast menu (category chips + compact photo list with + buttons); step 3 review & "Menejerga yuborish". Status NEW, source WAITER.
- **To'lov** (`/afitsant/tolov/:orderId`): tabs "Naqd" / "Karta" (section 9).
- **Ballarim** (`/afitsant/ballarim`): big total, level + progress bar, rank "Afitsantlar orasida 2-o'rin", badges earned, timeline of PointEvents (green +, red −, time, order code), mini bar chart last 7 days.
- When `order:ready` arrives for me: full-width top banner + vibration (`navigator.vibrate(200)` if supported) + bell sound.

### 11.14 Kitchen `/oshxona` (`KitchenLayout`, dark, landscape, works well at 1024×768 and 1920×1080)
- Top bar: Logo small, chef name, live clock, stats chips "Bugun: 18 ta · O'rtacha 14 daq · +92 ball", toggle "Ovoz yoqilgan", link "Stop-list", fullscreen button (`requestFullscreen`).
- **Board**: 3 columns "Navbatda" (IN_KITCHEN), "Tayyorlanmoqda" (COOKING), "Tayyor" (READY, last 15 min, faded after served). Column header with count. Cards oldest-first.
- KitchenCard: code + table big, waiter name, items with qty in large bold (e.g. "2 × Toshkent oshi"), each item tap-able to toggle READY (checkbox style), notes in amber, timer. Buttons: Navbatda → "Boshlash"; Tayyorlanmoqda → "Tayyor" (if some items not ticked → ConfirmDialog "Hamma taomlar tayyormi?").
- New order arrives → card slides into first column + double bell sound + column flash.
- **Stop-list** (`/oshxona/stop-list`): searchable list of all dishes with photos and a big toggle "Mavjud / Mavjud emas"; changes are instant for customers.
- **Statistika** (`/oshxona/statistika`): my orders today, avg time vs target per dish (table), my points timeline.

### 11.15 Manager panel `/menejer`
Sidebar: Jonli buyurtmalar, To'lovlar, Menyu, Stollar, Xodimlar, Smena hisoboti.
- **Jonli buyurtmalar** (`/menejer`): top filter bar (search by code/table, type filter). Kanban columns: "Yangi" (NEW — gold, sorted oldest first, card shows a dispatch timer "1:24" turning amber at 2:00 and terra at 5:00), "Oshxonada" (IN_KITCHEN + COOKING), "Tayyor" (READY), "Yetkazildi — to'lov kutilmoqda" (SERVED). On a NEW card: `AssignWaiterSelect` (waiter avatar, name, "2 ta faol buyurtma", sorted by fewest active), button "Oshxonaga yuborish" (disabled until waiter chosen), menu "⋯" → "Tahrirlash", "Bekor qilish". Click card → right Drawer with full detail and timeline (each status with time and who did it).
- **To'lovlar** (`/menejer/tolovlar`): 4 StatCards (Bugun jami, Naqd, Karta, To'lovlar soni); date range picker (Bugun / Kecha / 7 kun / Oy / custom); method filter; table columns: Vaqt, Buyurtma, Stol, Usul (badge "Naqd" olive / "Karta · UZCARD •••• 0007" sky), Summa, Qabul qildi, Chek (icon link). New payment row slides in at top with a gold highlight for 3 s. Button "CSV yuklab olish".
- **Menyu** (`/menejer/menyu`): table with photo thumb, name, category, price, prep time, toggles Mavjud / Mashhur, edit, delete. "Yangi taom" → Modal form (photo upload with preview OR image URL, all fields, validation). Categories tab with drag-to-reorder.
- **Stollar** (`/menejer/stollar`): table list + "Yangi stol"; each row "QR kod" → modal with QR (qrcode.react) + "Chop etish" (print card: logo, "5-stol", QR, "Telefoningiz kamerasi bilan skanerlang"). "Barcha QR kodlarni chop etish" → printable A4 grid.
- **Xodimlar** (`/menejer/xodimlar`): waiters and chefs list (avatar, name, role, phone, today's orders, today's points, active toggle); "Yangi xodim" (WAITER or CHEF) → shows generated temporary password once with copy button.
- **Smena hisoboti** (`/menejer/hisobot`): today: buyurtmalar, tushum, o'rtacha chek, o'rtacha dispatch / pishirish / yetkazish vaqti, bekor qilinganlar (with reasons), top 5 dishes today, staff of the day; "Chop etish".

### 11.16 Director panel `/direktor` (premium: same dark base, more gold, director.mp4 subtle header strip 140px with 25% opacity)
Sidebar: Boshqaruv paneli, Reyting va ballar, Xodimlar, Yangi xodim topish (Vakansiyalar, Nomzodlar), Buyurtmalar (opens manager live view), To'lovlar, Audit jurnali, Taqdimot rejimi, Loyiha haqida.
- **Boshqaruv paneli** (`/direktor`):
  - Period switch: Bugun / 7 kun / 30 kun / Yil.
  - Row 1 — 5 StatCards: Tushum, Buyurtmalar, O'rtacha chek, O'rtacha baho (stars), O'rtacha xizmat vaqti (order → served), each with trend vs previous period.
  - Row 2 — "Kunlik tushum" line/area chart (gold gradient fill, tooltip in so'm) 2/3 width + "Oyning eng yaxshi xodimi" card 1/3 (photo/avatar in gold frame with crown, name, role, points, 3 stats).
  - Row 3 — "Soatlar bo'yicha buyurtmalar" bar (highlight peak hours) + "Kategoriyalar ulushi" pie + "To'lov usullari" donut (Naqd vs Karta with %).
  - Row 4 — "Top 10 taom" horizontal bar with dish thumbnails + "Xizmat tezligi" multi-line (dispatch, cooking, delivery minutes per day).
  - Right side panel (collapsible) "Jonli lenta": last 20 real-time events with icons ("S-0431 to'landi · 86 000 so'm · Karta", "+10 ball — Aziza (oshpaz)").
  - "Ogohlantirishlar" card: staff with negative weekly points, dishes with rating < 3.5, orders late right now.
- **Reyting va ballar** (`/direktor/reyting`): period + role filter tabs (Hammasi, Afitsantlar, Oshpazlar, Menejerlar). Podium for top 3 (2nd-1st-3rd heights, gold/silver/bronze rings, avatars, points). Below: full `Leaderboard` table: O'rin, Xodim (avatar, name, level), Rol, Ball, Buyurtmalar, O'rtacha baho, O'rtacha vaqt, Nishonlar (badge chips), trend arrow. Row click → profile. Button "Ball berish / jarima" → Modal (select staff, Rag'bat / Jarima segmented, points slider 1–50, reason required). Accordion "Ball qoidalari" showing the POINT_RULES table.
- **Xodimlar** (`/direktor/xodimlar`): all staff incl. managers, filters, create any staff role, deactivate, reset password.
- **Xodim profili** (`/direktor/xodimlar/:id`): header (avatar, name, role, hired date "Ishga kirgan: 12.03.2025", phone, level progress), stat cards (jami ball, oy balli, buyurtmalar, o'rtacha baho, o'rtacha vaqt), line chart points per day (30 days), badges, PointsTimeline with filters (+ / −), table of last 50 orders, ratings comments list.
- **Vakansiyalar** (`/direktor/vakansiyalar`): cards with open/closed toggle, candidate counts per status, "Yangi vakansiya" modal, "Internetdan qidirish" button → `WebSearchPanel`.
- **WebSearchPanel** (Drawer): city input (default "Toshkent"), role keyword (prefilled from vacancy role: Afitsant → "ofitsiant", Oshpaz → "oshpaz povar", Menejer → "restoran menejeri"). Generated links (open in new tab, `rel="noopener noreferrer"`), each as a card with site name and short description:
  - hh.uz — resume search: `https://hh.uz/search/resume?text={q}`
  - hh.uz — vacancies of competitors (for salary comparison): `https://hh.uz/search/vacancy?text={q}`
  - OLX.uz — work section search: `https://www.olx.uz/rabota/q-{q-with-dashes}/`
  - LinkedIn people: `https://www.linkedin.com/search/results/people/?keywords={q} {city}`
  - Google: `https://www.google.com/search?q={q} rezyume {city}`
  - Telegram: text hint "Telegramda qidiring: «{q} {city} ish»" with a copy button.
  - Below: form "Topilgan nomzodni qo'shish" (name, phone, profile link, experience, note) → Candidate `source=WEB_SEARCH`.
  - **Do not scrape** any site. Before finishing, open each URL pattern once (web fetch/browser) to check it still works; if a pattern is outdated, fix it and note it in DECISIONS.md.
- **Nomzodlar** (`/direktor/nomzodlar`): vacancy filter; Kanban with drag-and-drop (5 columns: Yangi, Ko'rib chiqilmoqda, Suhbat, Ishga olindi, Rad etildi). CandidateCard: name, vacancy, experience "3 yil", source chip (Sayt / Internet / Qo'lda), age, date. Click → Drawer: all info, CV preview (PDF in iframe) / download, profile link, director note (autosave), interview date-time picker (when moved to Suhbat). Moving to "Ishga olindi" → modal "Akkaunt yaratish" (role prefilled from vacancy, phone from candidate) → shows temp password once → new staff appears in Xodimlar with `hiredAt` today and a welcome notification.
- **Audit jurnali** (`/direktor/audit`): table (time, user, action in Uzbek, entity link, details), filters, pagination. Log at least: login, order create/status changes/cancel, payment, menu changes, staff changes, manual points, candidate status changes, demo start/stop.

### 11.17 Utility pages
- `/ruxsat-yoq` 403, `*` 404 ("Bu sahifa menyuda yo'q" with photo of an empty plate and "Bosh sahifa" button), offline banner when socket disconnected > 5 s.

---

## 12. Media plan — every photo and video

**Sources:** Pexels and Unsplash only (free license). Use web search / their websites to find the files. **Download** every file into `client/public/media/...` (no hotlinking). Record each file in `CREDITS.md`: file name, source URL, author, license.

**Rules:** no emoji, no stickers, no clip-art, no cartoon food anywhere. Lucide icons are allowed only for UI controls. Every dish must have its own matching real photo (a plov photo for plov, not a random rice dish if a better match exists). Prefer photos with dark/moody backgrounds to fit the palette.

**Compression:** photos → WebP, dish photos 1200×900 (4:3), hero/background photos 1920 wide, ~120–250 KB each; also generate a tiny 24px-wide blurred version (base64 in a JSON manifest `media/manifest.json`) for `SmartImage` blur-up. Videos → MP4 H.264, 1280×720, 24–30 fps, 8–20 s seamless-ish loop, no audio track, ≤ 6 MB each, plus a poster `.webp` (first frame). If `ffmpeg` and `cwebp`/`sharp` are available, use them; otherwise use `sharp` (npm) for images and pick the smallest suitable download size for videos.

**Videos (6):**
| File | Used on | Search keywords |
|---|---|---|
| `video/hero.mp4` | Home hero | "restaurant interior evening", "fine dining ambience", "chef plating" |
| `video/menu.mp4` | Menu header | "food slow motion", "grill fire meat", "pouring tea slow motion" |
| `video/login.mp4` | Login left side | "chef cooking kitchen", "kitchen fire pan" |
| `video/careers.mp4` | Careers header | "restaurant team kitchen", "waiter serving" |
| `video/kitchen.mp4` | Home "Oshxonamiz" strip | "plov cooking kazan", "big pot cooking", "tandoor bread" |
| `video/director.mp4` | Director header strip | "restaurant dining room busy", "bokeh restaurant lights" |

`VideoBackground` props: `src`, `poster`, `overlay` ('dark' | 'gradient'), `opacity`. Behaviour: `autoPlay muted loop playsInline preload="metadata"`, pauses on `visibilitychange` hidden and when off-screen (IntersectionObserver), shows only poster on screens < 768px, on `prefers-reduced-motion`, and on `navigator.connection.saveData`.

**UI photos (`media/ui/`):** interior-1/2, kazan-plov, team-kitchen, chef-portrait (bosh oshpaz), set-table (QR welcome), empty-plate (empty states/404), closed-door (403), street-night (location), benefits ×4 (salary, staff meal, awards, growth), steps ×5 (ordering on phone, manager at desk/tablet, chef cooking, waiter with plates, card payment terminal), vacancy headers ×3 (waiter, cook, barista).

**Category photos (`media/categories/`):** one per category (7).

**Dish photos (`media/food/`):** one per dish from section 13, file name = dish slug + `.webp`.

**Avatars (`media/avatars/`):** for staff use neutral professional portrait photos from Pexels/Unsplash (adults in work clothes), or initials avatars if suitable photos are not found — note the choice in DECISIONS.md. Customers always use initials avatars.

If a download fails, try another source. As a last resort only, use a dark gradient with the dish name — but the final product must have a real photo for **every** seeded dish (check this in the final checklist).

---

## 13. Seed data

`npm run seed` = reset DB + push schema + seed everything (idempotent). `npm run reset` = same.

### 13.1 Staff (password in brackets) — show these on the login page "Demo kirish" box
| Name | Role | Phone | Password |
|---|---|---|---|
| Bahodir Rahimov | DIRECTOR | +998900000001 | direktor123 |
| Dilnoza Yusupova | MANAGER | +998900000002 | menejer123 |
| Sardor Qodirov | MANAGER | +998900000008 | menejer123 |
| Rustam Karimov (bosh oshpaz) | CHEF | +998900000003 | oshpaz123 |
| Aziza Tursunova | CHEF | +998900000004 | oshpaz123 |
| Otabek Nazarov | CHEF | +998900000009 | oshpaz123 |
| Javohir Aliyev | WAITER | +998900000005 | afitsant123 |
| Madina Ergasheva | WAITER | +998900000006 | afitsant123 |
| Shohruh Islomov | WAITER | +998900000007 | afitsant123 |
| Nilufar Saidova | WAITER | +998900000011 | afitsant123 |
| Test Mijoz | CUSTOMER | +998900000010 | mijoz123 |
Plus 40 generated customers with Uzbek names (for history), password `mijoz123`.

### 13.2 Tables (15)
Asosiy zal: 1–8 (2, 2, 4, 4, 4, 6, 6, 8 seats). VIP xona: 9–11 (8, 10, 12). Terrasa: 12–15 (2, 4, 4, 6). `qrToken` = nanoid(10).

### 13.3 Menu (7 categories, 45 dishes) — name · price (so'm) · unit/weight · prepMinutes · flags
Write a 1–2 sentence appetizing Uzbek description for each.

**1. Milliy taomlar** (`milliy-taomlar`)
- Toshkent oshi · 45 000 · 350 g · 8 · popular
- To'y oshi · 48 000 · 350 g · 8 · popular
- Samarqand oshi · 47 000 · 350 g · 8
- Lag'mon · 38 000 · 400 g · 15 · popular
- Qovurma lag'mon · 40 000 · 350 g · 15 · spicy
- Manti (5 dona) · 35 000 · 5 dona · 20 · popular
- Chuchvara · 32 000 · 300 g · 15
- Dimlama · 42 000 · 400 g · 18
- Norin · 40 000 · 300 g · 10
- Qozon kabob · 55 000 · 350 g · 20

**2. Sho'rvalar** (`shorvalar`)
- Qo'y go'shtli sho'rva · 30 000 · 400 ml · 10 · popular
- Mastava · 28 000 · 400 ml · 10
- Moshxo'rda · 27 000 · 400 ml · 10 · vegetarian
- Chuchvara sho'rva · 30 000 · 400 ml · 12
- Qo'ziqorinli krem-sho'rva · 34 000 · 300 ml · 12 · vegetarian

**3. Kaboblar va grill** (`kaboblar`)
- Qo'y go'shti shashlik · 28 000 · 1 six · 15 · popular
- Mol go'shti shashlik · 26 000 · 1 six · 15
- Jigar kabob · 22 000 · 1 six · 12
- Lula kabob · 25 000 · 1 six · 14 · spicy
- Tovuq qanotlari · 34 000 · 6 dona · 16
- Ribay steyk · 145 000 · 300 g · 22

**4. Salatlar** (`salatlar`)
- Achchiq-chuchuk · 18 000 · 250 g · 5 · vegetarian · spicy
- Toshkent salati · 32 000 · 250 g · 7
- Sezar salati · 42 000 · 280 g · 8
- Grek salati · 38 000 · 280 g · 7 · vegetarian
- Olivye · 30 000 · 250 g · 6

**5. Somsa va non** (`somsa-va-non`)
- Tandir somsa · 12 000 · 1 dona · 12 · popular
- Qovoqli somsa · 10 000 · 1 dona · 12 · vegetarian
- Patir non · 10 000 · 1 dona · 3 · vegetarian
- Obi non · 6 000 · 1 dona · 2 · vegetarian

**6. Desertlar** (`desertlar`)
- Napoleon · 28 000 · 1 bo'lak · 4
- Medovik · 26 000 · 1 bo'lak · 4 · popular
- Chak-chak · 22 000 · 150 g · 3
- Paxlava · 24 000 · 150 g · 3
- Muzqaymoq (3 shar) · 20 000 · 3 shar · 3

**7. Ichimliklar** (`ichimliklar`)
- Ko'k choy · 8 000 · choynak · 3 · popular
- Qora choy limon bilan · 10 000 · choynak · 3
- Uy kompoti · 15 000 · 1 l · 2
- Ayron · 12 000 · 0.4 l · 2
- Limonad (yalpizli) · 25 000 · 0.4 l · 4
- Espresso · 18 000 · 30 ml · 3
- Kapuchino · 25 000 · 250 ml · 4
- Apelsin fresh · 30 000 · 0.3 l · 4
- Mineral suv · 8 000 · 0.5 l · 1
- Anor sharbati · 28 000 · 0.3 l · 4

### 13.4 History generator (`seed-data/history.js`)
- ~450 orders over the last 60 days (deterministic random with a fixed seed so results are stable).
- Distribution: hours 11–23 with peaks 12–14 and 19–22; Fri–Sun +40%; 80% DINE_IN, 20% TAKEAWAY; 1–6 items per order, drinks in 70% of orders, bread in 50% of dine-in.
- 96% reach PAID, 4% CANCELLED (with realistic reasons: "Mijoz kutishni xohlamadi", "Taom tugab qolgan").
- Realistic timings: dispatch 0.5–6 min, cooking around targetMinutes ± 40%, delivery 1–10 min; give some staff consistently better numbers so the ranking is meaningful (e.g. Aziza fastest chef, Madina best-rated waiter, Shohruh often late).
- Payments 55% CARD (mix of UZCARD/HUMO/VISA/MASTERCARD last4), 45% CASH (with cashGiven rounded up to 10 000/50 000 and change).
- Ratings on 60% of paid orders (mostly 4–5★, some 3★, few 1–2★ with comments).
- Generate PointEvents by running the **same** pointsService rules on the history (not random numbers), plus 6 manual bonuses/penalties from the director with reasons.
- Keep the live system clean: no active orders after seed except **4 demo active orders** (one in each of NEW, IN_KITCHEN, COOKING, READY) so every panel has something to show on first open.
- 3 vacancies (Afitsant — 4–6 mln, Oshpaz yordamchisi — 5–7 mln, Barista — 4–5.5 mln) and 10 candidates across statuses and sources.
- 20 audit log entries and a few unread notifications per staff member.

---

## 14. Notifications, sounds, toasts

- `useSound` generates sounds with the Web Audio API (no files): `bell` (new order — two soft sine tones 880→1320 Hz), `ready` (three rising tones), `cash` (short bright chime for payments), `error` (low short tone). Browsers need a user gesture first: show a small "Ovozni yoqish" pill on staff panels until the user clicks anywhere.
- Who hears what: Manager — new order, ready, payment; Chef — new kitchen order; Waiter — my order ready, cash-request from table; Director — payment (soft), new candidate.
- Every important event also creates a `Notification` row and appears in `NotificationBell`.
- Toast texts (examples): "Yangi buyurtma: S-0432 · 7-stol", "S-0432 oshxonaga yuborildi", "S-0432 tayyor — 7-stol", "To'lov qabul qilindi: 128 700 so'm (Karta)", "+10 ball: Tez yetkazdingiz".
- Tab title shows unread count for staff: "(3) Jonli buyurtmalar · Saroy".

---

## 15. Responsive, accessibility, performance

- Breakpoints (Tailwind default): sm 640, md 768, lg 1024, xl 1280, 2xl 1536. Test at 375×812 (iPhone), 768×1024 (iPad), 1024×768 (kitchen tablet), 1440×900 (laptop), 1920×1080 (TV/desktop).
- Customer & waiter pages: mobile-first. Kitchen: tablet landscape first. Manager & director: desktop first, usable on tablet (sidebar → drawer, tables scroll horizontally, charts stack).
- Accessibility: semantic HTML, every image has Uzbek `alt` (dish name), buttons have labels (`aria-label` for icon-only), focus-visible rings, keyboard usable modals and kanban (buttons as alternative to drag), color is never the only signal (status badges have text + icon), `lang="uz"` on `<html>`.
- Performance: route-level code splitting (each role panel lazy), images lazy below the fold with width/height set (no layout shift), videos as in section 12, RTK Query caching, Socket updates use tag invalidation (no polling). Lighthouse on Home (desktop): Performance ≥ 85, Accessibility ≥ 90 — check and note scores in README.

---

## 16. Presentation mode (for showing teacher and parents)

Page `/direktor/taqdimot` (director only) + public `/loyiha-haqida`.
- **"Simulyatsiyani boshlash"** button → server `demoSimulator` creates a realistic order every 20–40 s from random demo customers (source DEMO) and, **optionally**, auto-plays staff steps with realistic delays (toggle "Xodimlar harakatini avtomatlashtirish": manager sends to kitchen after 30–90 s, chef starts after 20–60 s and finishes near target time, waiter serves after 1–4 min, payment card/cash after 1–2 min, rating 50%). This lets the audience watch orders flow through all panels and points appear live without clicking everything by hand. Real user actions still work at the same time. "To'xtatish" stops it. Auto-stops after 30 min.
- **"Hamma panellarni ochish"** button → opens 5 new browser windows/tabs, each auto-logged as a different role (use a dev-only endpoint `POST /api/demo/impersonate-link` that returns one-time login tokens valid 2 minutes; disabled when `SIMULATION_MODE=false`). If the browser blocks popups, show the 5 links to click.
- **Guided script** on the page: a numbered checklist "Taqdimot ssenariysi" — 1. Mijoz sifatida buyurtma bering, 2. Menejer panelida qabul qiling, 3. Oshpaz panelida tayyorlang, 4. Afitsant yetkazsin, 5. Karta bilan to'lang (test karta 8600 0000 0000 0007), 6. Menejerda to'lovni ko'ring, 7. Direktorda ballar va reytingni ko'ring, 8. Ish o'rinlari sahifasidan ariza topshiring va nomzodni ishga oling. Each step has a "Ochish" link.
- "Ma'lumotlarni qayta tiklash" (reset to seed) with ConfirmDialog.

---

## 17. Security and validation rules

- Passwords: bcrypt (10 rounds); min 6 chars. JWT secret from env; cookie httpOnly, sameSite lax, secure in production.
- Role checks on every route (`requireRole`) and ownership checks (customer can only read/pay/rate/cancel own orders; waiter only acts on assigned orders).
- zod validation on every body/query; phone regex `^\+998\d{9}$`; prices positive integers ≤ 10 000 000; quantity 1–50; notes ≤ 200 chars; reasons 5–200 chars.
- helmet, CORS only `CLIENT_URL` with credentials, rate limits: login 10/min, register 5/min, apply 5/hour, card payment 10/min per user.
- Uploads: CV only `application/pdf` ≤ 5 MB, dish photos only jpeg/png/webp ≤ 3 MB, random file names, served from `/uploads` with `Content-Disposition` safe headers.
- Never log card numbers, CVV, passwords (mask in request logging).
- Demo/impersonation endpoints work only when `SIMULATION_MODE=true` and only for DIRECTOR.

---

## 18. Testing

Backend with Vitest + Supertest using a separate SQLite file (`test.db`), reset before each test file. Required tests:
1. **auth.test.js** — register, login success/fail, `/me`, logout, rate limit.
2. **permissions.test.js** — waiter cannot access director endpoints (403); customer cannot see other customer's order; chef cannot send to kitchen.
3. **orderFlow.test.js** — full flow NEW → IN_KITCHEN → COOKING → READY → SERVED → PAID with correct timestamps, table status changes, server-side totals (client sends fake price → ignored), illegal transition → 400, cancel rules, unavailable dish → 400, prepaid card then SERVED → auto PAID.
4. **payment.test.js** — Luhn on all test cards, card type detection, failing cards return 402 with Uzbek reason, cash change calculation, cash less than total → 400, no full card number stored.
5. **points.test.js** — each rule fires with correct points for boundary values (e.g. delivery exactly 3:00, cooking exactly 120% of target), manual points validation, leaderboard ordering.
Also a small frontend smoke test with Playwright (if installable): login as each demo role and see the panel title. Take the screenshots for `/screenshots` in the same run.

---

## 19. Build phases (in order — verify after each)

1. **Setup** — monorepo, Vite + Tailwind with tokens and fonts, Express skeleton, Prisma schema, `npm run dev` works, `uz.js` locale, `formatSum`.
2. **Design system** — all `components/ui`, layouts, Logo, ornament, VideoBackground, SmartImage (with temporary placeholders until phase 10).
3. **Auth & roles** — endpoints, cookie JWT, guards, login/register pages with demo box, role redirects, 403/404.
4. **Menu & tables** — APIs, customer home (structure), menu page, dish modal, cart, QR table entry, manager menu & tables CRUD, QR printing.
5. **Orders + Socket.io** — state machine, all order endpoints, socket rooms/events, socketMiddleware, manager live kanban, kitchen board, waiter panel, customer tracker, notifications + sounds.
6. **Payments** — cash and card flows, 3D card, test cards, receipt + print, manager payments page with live rows + CSV.
7. **Points** — pointsService, awards on events, waiter/chef "my points", leaderboard, manual points, badges, levels.
8. **Director** — analytics endpoints, dashboard charts, employee of month, live feed, warnings, staff list + profile, audit log.
9. **Hiring** — vacancies, careers pages + apply with CV, candidates kanban, web search panel (check URL patterns), hire → create account.
10. **Media** — research notes, download/compress all photos and videos, manifest with blur placeholders, CREDITS.md, replace every placeholder.
11. **Seed & presentation** — full seed with history generated through real services, presentation mode + simulator, About project page.
12. **Polish & QA** — responsive pass at all 5 sizes, accessibility pass, Lighthouse, tests green, screenshots, README.

---

## 20. Final acceptance checklist (all must be ✔ before you say "done")

**Run**
- [ ] On a clean clone: `npm install` → `npm run seed` → `npm run dev` works with Node 20 on macOS, no Docker, no extra services.
- [ ] No errors in the browser console or server log on any page.

**Flow (test with 5 windows side by side)**
- [ ] Customer orders from `/menyu` for table 5 → appears instantly in Manager "Yangi" with sound.
- [ ] Manager assigns Javohir and sends to kitchen → card appears in Kitchen "Navbatda" with sound; customer tracker moves.
- [ ] Chef "Boshlash" → timer runs; ticks items; "Tayyor" → Javohir's phone screen shows banner + sound; customer sees "Tayyor".
- [ ] Javohir "Yetkazildi" → customer sees pay options.
- [ ] Customer pays with `8600 0000 0000 0007` → success → receipt → payment row appears instantly in Manager "To'lovlar" with gold highlight; Director revenue updates.
- [ ] Points for manager, chef and waiter appear in Director "Jonli lenta" and leaderboard.
- [ ] Cash payment with change works; `4000 0000 0000 0002` shows "Kartada mablag' yetarli emas".
- [ ] Customer rates 5★/5★ → extra points to chef and waiter.
- [ ] Chef marks "Lag'mon" unavailable → disappears from customer menu instantly (greyed).

**Security**
- [ ] Waiter opening `/direktor` → 403 page; API returns 403 for wrong roles; customer cannot open another customer's order.

**Director & hiring**
- [ ] Dashboard charts are full from seeded history; period switch works; employee of the month shown; podium & badges shown.
- [ ] Manual bonus/penalty works and appears in timeline.
- [ ] Applying on `/ish-orinlari` with a PDF → candidate appears in Director kanban live; dragging to "Ishga olindi" creates a working staff login.
- [ ] Every "Internetdan qidirish" link opens a correct, working search page.

**Design & media**
- [ ] Every dish, category and section has a real photo; zero emoji/stickers/clip-art for food.
- [ ] Background videos on home hero, kitchen strip, menu, login, careers, director header; poster only on mobile / reduced motion.
- [ ] Looks polished at 375, 768, 1024, 1440, 1920 widths.
- [ ] Presentation mode simulator runs and orders flow through all panels on their own.

**Docs**
- [ ] `npm test` all green.
- [ ] `README.md` (Uzbek): project description, features, screenshots, tech stack, install & run, demo accounts table, test cards table, presentation script, folder structure, author.
- [ ] `DECISIONS.md`, `DESIGN_NOTES.md`, `CREDITS.md` complete; `/screenshots` has every main page of every role.

**Start now with Phase 1. Do not ask any questions. Do not stop until every checkbox above is ✔.**
