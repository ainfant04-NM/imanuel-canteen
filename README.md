# Imanuel Canteen

A mobile-first pre-order app for **Imanuel Canteen, Christ the King Engineering College**. Students browse the day's menu, choose a pickup slot and pay at the counter; the canteen gets a live kitchen board and menu controls.

Built with **Next.js 15 (App Router) + TypeScript + Tailwind CSS 4**, **Prisma 8** and **PostgreSQL**. Ships as an installable **PWA** and as an **Android APK** (Capacitor) built by GitHub Actions.

| Student menu | Live order tracking | Kitchen board |
| --- | --- | --- |
| ![Menu](docs/menu.jpg) | ![Order tracking](docs/order-tracker.jpg) | ![Admin board](docs/admin-board.jpg) |

---

## What's inside

**Students**

- Roll number + PIN login, self-registration
- Illustrated menu with search, category filters and a veg-only filter
- Dish detail sheet, cart with quantity steppers (persisted in `localStorage`)
- Pickup-time selection, counter note and checkout
- Live order tracking with 5-second polling: `Placed → Preparing → Ready → Picked up`
- Order history and one-tap reorder
- Profile with order stats, usual order and PWA install prompt

**Canteen staff**

- PIN login with role-guarded routes
- Live board with three kitchen columns and auto-refresh
- One-tap status moves, order cancellation, notes and student info
- Today's orders, expected revenue, items sold, kitchen load and top dishes
- Menu management: add/edit dishes, prices, prep time, veg flag, photos, sold-out toggles and categories

**Design**

- Custom palette: ink `#17211C`, paper `#FAF7EF`, steel `#EDF0EC`, turmeric `#F0A500`, tomato `#D6402F`, leaf `#1E7A4F`
- Bricolage Grotesque display type + DM Sans body type
- Hand-built flat-illustration dish artwork in `public/dishes/`
- Mobile-first layouts with desktop admin board, safe-area support, reduced-motion support and accessible dialogs

---

## Demo accounts

| Role | Roll number | PIN |
| --- | --- | --- |
| Canteen staff | `admin` | `4321` |
| Student | `21CS001` | `1234` |
| Student | `21CS002` | `1234` |

The seed also creates three orders in different states so the admin board is not empty. **Change the demo PINs before using this with real students.**

---

## Quick start (local)

Requirements: Node 20.9+ (Node 24 tested), npm, and a PostgreSQL 15+ database.

```bash
npm install
cp .env.example .env
```

Set in `.env`:

```dotenv
DATABASE_URL="postgresql://…"
AUTH_SECRET="a long random string"
```

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Initialise the Prisma 8 contract and database, then seed:

```bash
npm run contract:emit
npm run db:init
npm run db:seed

npm run dev
```

Open <http://localhost:3000>. Sign in with a demo account above.

### Useful scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Next dev server with Turbopack |
| `npm run build` | Emit the Prisma contract then production build |
| `npm run db:init` | Apply the contract to the database |
| `npm run db:verify` | Verify the database matches the contract |
| `npm run db:seed` | Seed categories, 18 dishes, demo users and orders |
| `npm run contract:emit` | Regenerate `contract.json` / `contract.d.ts` |
| `npm run art:dishes` | Regenerate the 18 illustrated dish JPEGs |
| `npm run art:icons` | Regenerate PWA/app icons |
| `npm run android:assets` | Regenerate Android launcher/splash assets |

### Prisma 8 notes

This project uses the contract-first Prisma 8 release candidate, not the Prisma 7 `schema.prisma` API.

- `src/prisma/contract.prisma` is the data contract (must start with `// use prisma-8`).
- `src/prisma/db.ts` exports the typed runtime client.
- Server code uses `db.orm.public.Model`; transactions use `db.transaction(...)`.
- After changing the contract: `npm run contract:emit` and `npm run db:init`.
- The schema, generated client and query patterns follow the installed `prisma-8` skill.

---

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import it at <https://vercel.com/new>.
3. Add environment variables:
   - `DATABASE_URL` — the PostgreSQL connection string.
   - `AUTH_SECRET` — a long random secret (must stay stable, or everyone is logged out).
4. Deploy. The `prebuild` script regenerates the contract automatically and `npm run build` runs the Next build.
5. Visit the deployment, sign in as `admin` / `4321`, and confirm the board loads.

### Temporary Prisma Postgres

The included database was created with `npx prisma create-db`, which is temporary. Claim it from the link provided with the project handover, or replace `DATABASE_URL` with any PostgreSQL 15+ database and run `npm run db:init && npm run db:seed` again.

> Prisma Postgres uses `sslmode=require`. The `pg` driver prints a security note about SSL modes; it is a warning from the driver and not an application error.

---

## Installable PWA

- `public/manifest.json` — standalone display, icons, shortcuts to Menu and Orders
- `public/sw.js` — network-first navigations with an offline fallback, cache-first static assets
- `public/offline.html` — branded offline screen
- `app/icon.png` / `app/apple-icon.png` — Next metadata icons
- `components/pwa/install-prompt.tsx` — in-app install button when the browser offers it

Service workers only register in production builds (`npm run build && npm start`). On Android Chrome use **Add to Home screen**; on iOS use **Share → Add to Home Screen**.

---

## Android APK

The Android project in `android/` is generated by **Capacitor 9**. Because this is a server-rendered Next.js app with a database and server actions, the Android shell loads the deployed app URL rather than bundling the app as static files.

<img src="docs/android-menu.png" alt="Imanuel Canteen running as an Android app" width="300" />

### GitHub Actions (recommended)

1. Deploy the web app first and copy its HTTPS URL.
2. In the GitHub repository: **Settings → Secrets and variables → Actions → Variables → New repository variable**.
   - Name: `CAPACITOR_SERVER_URL`
   - Value: e.g. `https://imanuel-canteen.vercel.app`
3. Run **Actions → Android APK → Run workflow**. You can also pass a URL for a one-off build.
4. When the job finishes, download the **imanuel-canteen-apk** artifact. It contains `imanuel-canteen-<ref>.apk`.
5. Enable **Install unknown apps** on the Android phone, then install the APK.

Pushing a tag such as `v1.0.0` also builds the APK and attaches it to a GitHub Release.

The CI workflow installs Java 21, Android SDK 37 and runs `npx cap sync android` with your URL before `./gradlew assembleDebug`. The debug APK is signed with the standard Android debug key, which is fine for a college demo but not for Play Store distribution.

### Local Android build

If you have the Android SDK (platform 37 + build-tools 36) and Java 21+:

```bash
# Point the shell at your deployed site
CAPACITOR_SERVER_URL="https://your-app.vercel.app" npx cap sync android

# Or test against the Next dev server on your LAN
CAPACITOR_SERVER_URL="http://192.168.1.10:3000" npx cap sync android

cd android
./gradlew assembleDebug
```

The APK is at `android/app/build/outputs/apk/debug/app-debug.apk`.

For LAN testing, start Next with `npm run dev -- -H 0.0.0.0`, put the computer and phone on the same Wi-Fi, and use the computer's LAN IP. Debug builds allow cleartext HTTP; release builds should always use HTTPS.

For the standard Android emulator, `http://10.0.2.2:3000` reaches a server running on the host machine.

---

## Project layout

```text
app/
  (auth)/            login + register
  (student)/         menu, checkout, orders, order tracking, profile
  (admin)/admin/     live order board + menu management
  actions/           server actions (auth, orders, admin menu)
components/
  admin/             staff shell, board, menu editor
  auth/              login/register forms
  cart/              tray bar, sheet, stepper
  checkout/          pickup slots and place-order flow
  menu/              menu client, dish cards/sheet, veg mark, artwork fallback
  orders/            order card, status badge, tracker
  pwa/               service-worker registration + install prompt
  ui/                nav, toast, submit button
lib/                 auth/session, data access, cart state, formatting, types
src/prisma/          Prisma 8 contract, generated types, runtime client
scripts/             seed + artwork/icon/Android asset generators
public/              PWA manifest, service worker, offline page, dish art, icons
android/             Capacitor Android project
.github/workflows/   Android APK CI
```

### Route map

| Route | Access | Purpose |
| --- | --- | --- |
| `/login`, `/register` | public | Authentication |
| `/menu` | student | Today's menu |
| `/checkout` | student | Pickup slot and place order |
| `/orders`, `/orders/[id]` | student | History and live tracking |
| `/profile` | student | Account, stats, install, logout |
| `/admin` | staff | Live kitchen board |
| `/admin/menu` | staff | Menu CRUD and sold-out toggles |

---

## Data model

- `User` — name, roll number, bcrypt PIN hash, `STUDENT` / `ADMIN`
- `Category` — menu sections with sort order
- `Dish` — price in **paise**, description, art, veg flag, availability, prep minutes
- `Order` — unique pickup code, student, status, pickup time, note, total in paise
- `OrderItem` — dish reference plus name/price snapshot and quantity

Status transitions are enforced server-side:

```text
PLACED → PREPARING → READY → PICKED_UP
   ↘         ↘
        CANCELLED
```

Prices are stored as integers in paise to avoid floating-point money bugs. `OrderItem` snapshots the dish name and price so historical orders stay correct after menu edits.

---

## Deliberately out of scope (v1)

- Online payments / payment gateway (pay at pickup only)
- Multiple canteens or campuses
- Realtime sockets, push notifications, ratings
- Native push, background order tracking, Play Store signing

---

## Security notes

- Session cookies are `httpOnly`, `sameSite=lax`, secure in production, signed with `AUTH_SECRET` for 30 days.
- Middleware guards student/staff routes; server actions re-check the session and role.
- PINs are hashed with bcrypt; minimum 4 digits is a demo trade-off — use longer PINs or college SSO for production.
- All order totals are recalculated from the database at checkout; prices sent by the client are ignored.
- The admin board and menu editor are protected on both the route and server-action layers.
