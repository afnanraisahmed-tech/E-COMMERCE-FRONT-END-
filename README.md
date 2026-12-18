# AFNAN AHMED — E-Commerce Admin Dashboard

A polished, responsive frontend-only commerce administration dashboard built with React, Vite and JavaScript. The interface uses a premium black, grey, white and red design system. Application records, demo accounts and the active session are stored in the browser's LocalStorage.

## Features

- **Authentication:** account registration, sign in, sign out, persistent signed-in session, duplicate-email checks, password validation and protected routes. Passwords are stored as salted PBKDF2-SHA-256 hashes (Web Crypto API), not as plain text.
- **Dashboard:** KPI cards, sales chart, channel visualization, recent orders, top products and activity overview.
- **Vendor and buyer management:** create, view, edit, search, filter and delete records.
- **Products:** CRUD, search, filters, categories, inventory and publication status.
- **Shipping and categories:** CRUD management.
- **Commerce:** orders, payments, reviews, cart, wishlist and validated demo checkout.
- **Settings:** locally persisted workspace preferences.
- **UX:** responsive desktop/mobile navigation, route and card entrances, animated metrics, notification interactions, theme switching, hover/focus feedback, modal forms, table actions and reduced-motion support.

## Tech stack

- React + Vite + JavaScript
- React Router
- Lucide React icons
- Custom responsive CSS
- LocalStorage + Web Crypto API (PBKDF2 password hashing)

## Setup

Requires Node.js 18+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## Production build

```bash
npm run build
npm run preview
```

## Authentication and security notes

Create an account on the Sign up page, then use the same email and password to sign in. The session remains active after refreshing the page. Use Sign out in the sidebar or top bar to end the session. Account records and the session are stored in this browser only.

**Important:** This is a frontend assignment/demo, not production authentication. LocalStorage can be read or modified by the device owner and by scripts running in the same origin. Client-side password hashing does not replace server-side authentication, secure session cookies, rate limiting, account recovery or a backend. Do not use a real/reused password. Checkout and payment screens are demonstrations and do not process real money.

Authentication uses the browser Web Crypto API, which requires a secure context. Use the Vite `http://localhost` address during development or deploy the app over HTTPS; opening the app as a `file://` URL or over non-secure HTTP will prevent sign-in and account creation.

## Data storage

Data is saved under `aa_`-prefixed LocalStorage keys. Clearing this site's browser storage resets the local workspace. Different browsers/devices do not share this data.

## Folder structure

```text
shopadmin/
├── index.html
├── package.json
├── README.md
└── src/
    ├── components/       # Sidebar, topbar and modal
    ├── context/          # Application state and local authentication
    ├── data/             # Starter/demo records
    ├── layouts/          # Protected dashboard shell
    ├── pages/            # Dashboard, auth, CRUD and commerce screens
    ├── utils/             # LocalStorage helpers
    ├── main.jsx           # Routes and application entry
    └── styles.css         # Design system and responsive styles
```

## Live URL

Add your deployed URL here:

`____________________________________________________________`

## Deployment

Deploy to Vercel or Netlify with build command `npm run build` and output directory `dist`.
