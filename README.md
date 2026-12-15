# AMP TRAVELS

**Your Journey, Our Responsibility.**

A full-stack travel and vehicle-rental website: public site for customers, booking inquiries, and a secure owner dashboard.

- **Frontend:** React (Vite), Tailwind CSS, React Router, Lucide icons
- **Backend:** Node.js, Express
- **Database:** MySQL 8 (MariaDB 10.5+ also works)

## Features

**Customers:** Home, About, Services, Vehicles (filter + search), Vehicle Details (gallery, rates, features), Booking Inquiry (with WhatsApp follow-up), Contact (form + Google Map), floating WhatsApp button.

**Owner dashboard (`/admin`):** add / edit / delete vehicles, upload photos, quick price and availability edits, manage services, view and update booking inquiries (call or WhatsApp the customer in one tap), read contact messages, edit company name, phone, WhatsApp, email, address and map.

All vehicles, services and company details come from the database. Nothing is hardcoded.

## Project structure

```
amp-travels/
├── client/                 React app
│   └── src/
│       ├── api/            axios instance
│       ├── components/     Navbar, Footer, VehicleCard, BookingForm, ...
│       ├── context/        Auth + Settings providers
│       ├── hooks/          useFetch, useDocumentTitle
│       ├── pages/          public pages
│       │   └── admin/      owner dashboard pages
│       └── utils/          constants, helpers, icons
└── server/                 Express API
    ├── config/             env + MySQL pool
    ├── controllers/        request handlers
    ├── db/                 schema.sql + init.js (tables, admin, starter data)
    ├── middleware/         auth, uploads, error handling
    ├── routes/             API routes
    └── uploads/            uploaded vehicle photos
```

## Setup

You need **Node 18+** and a running **MySQL** server.

### 1. Backend

```bash
cd server
npm install
cp .env.example .env        # then edit .env
npm run db:init             # creates the database, tables, admin account, starter data
npm run dev                 # API on http://localhost:5000
```

In `.env` set your MySQL credentials, a long random `JWT_SECRET`
(`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`), and the
`ADMIN_EMAIL` / `ADMIN_PASSWORD` for the owner login. **Use a strong password** and change it from the example.

`db:init` is safe to re-run: it never overwrites existing data. It adds 10 services, your company settings and
9 sample vehicles with placeholder photos (set `SEED_SAMPLE_VEHICLES=false` to skip the vehicles).

### 2. Frontend

```bash
cd client
npm install
npm run dev                 # http://localhost:5173 (proxies /api and /uploads to :5000)
```

### 3. First steps as the owner

1. Open `http://localhost:5173/admin/login` (also linked as "Owner login" in the footer).
2. **Company Settings:** enter your real name, phone, WhatsApp (with country code, e.g. `919876543210`), email, address and Google Maps embed link.
3. **Vehicles:** replace the sample vehicles with your own and upload real photos (JPG/PNG/WEBP, up to 5 MB, 6 per vehicle).

## Deploying

**Single server (simplest):**

```bash
cd client && npm install && npm run build
cd ../server && npm install --omit=dev
NODE_ENV=production node server.js     # or run under PM2 / systemd
```

When `client/dist` exists the API also serves the website, so one Node process handles everything. Put Nginx (or your host's proxy) in front with HTTPS. In production the server refuses to start if `JWT_SECRET` is missing or weak.

**Separate hosting:** build the client with `VITE_API_BASE_URL=https://api.yourdomain.com` and set `CLIENT_URL=https://yourdomain.com` in the server `.env` (comma-separated for several origins). Uploaded photos live in `server/uploads`, so keep that folder on persistent storage and back it up with the database.

## Security notes

- Admin passwords are bcrypt-hashed; the API uses signed JWTs (8 h by default) and every admin route is checked server-side.
- Login is rate limited (10 attempts / 15 min); public booking and contact forms are limited too.
- All inputs are validated on the server and all SQL uses parameters.
- Uploads are checked by size, type **and file signature**, stored under random names, and deleted when a vehicle is removed.
- The vehicle registration number is stored but never sent to public visitors.
- There is no password-reset screen. To change the owner password, update the `admins` row with a new bcrypt hash, or delete the row and re-run `npm run db:init` with a new `ADMIN_PASSWORD`.

## Things to customise

- **Testimonials** on the home page are sample text in `client/src/utils/constants.js`. Replace them with real reviews.
- **Hero / About photos** use stock image links in `Home.jsx` and `About.jsx`. Swap in your own.
- Bookings are **inquiries**: the owner confirms availability and fare by call or WhatsApp. There is no online payment or email notification yet.
