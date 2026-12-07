# MLSC Website — Cummins College of Engineering for Women, Pune

Official club website for the **Microsoft Learn Student Club (MLSC), CCEW Pune**, built as a MERN + TypeScript monorepo. This repository currently contains the initial project scaffold (the retro Windows XP desktop UI will be layered onto this foundation in upcoming milestones).

## Tech Stack

- **Frontend:** React, Vite, TypeScript, React Router, Axios
- **Backend:** Node.js, Express, TypeScript, Zod, Helmet, Morgan, CORS, express-rate-limit
- **Database:** MongoDB with Mongoose (local MongoDB or MongoDB Atlas)
- **Tooling:** ESLint, Prettier, `concurrently`, `tsx`

## Folder Structure

```text
mlsc-website/
├── client/                      # React + Vite + TS frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/              # Pixel icons & wallpaper (future)
│   │   ├── components/          # Reusable UI components (future)
│   │   ├── pages/               # Section pages (Home, Events, Achievements, About, Contact)
│   │   ├── hooks/               # Custom React hooks
│   │   ├── services/            # Axios instance & typed API helpers (api.ts)
│   │   ├── styles/              # Global CSS variables & resets (global.css)
│   │   ├── types/               # Shared frontend TypeScript types
│   │   ├── App.tsx              # Router & placeholder views
│   │   └── main.tsx             # React entry point
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
├── server/                      # Express + TS backend
│   ├── src/
│   │   ├── config/              # db.ts (Mongoose connection), env.ts (Zod env validation)
│   │   ├── controllers/         # Route handlers
│   │   ├── middleware/          # errorHandler.ts, notFound.ts, rateLimiter.ts
│   │   ├── models/              # Mongoose schemas & models
│   │   ├── routes/              # Express routers
│   │   ├── utils/               # asyncHandler.ts, seed.ts
│   │   ├── app.ts               # Express app configuration
│   │   └── server.ts            # DB connection + HTTP server startup
│   ├── .env.example
│   ├── tsconfig.json
│   └── package.json
├── .gitignore
├── .editorconfig
├── package.json                 # Root workspace scripts
└── README.md
```

## Prerequisites

- **Node.js** v18+ and **npm**
- **MongoDB** (either a local `mongod` instance running on `mongodb://127.0.0.1:27017` or a MongoDB Atlas connection string)

## Setup & Running Locally

1. **Install all dependencies** (root, client, and server):

   ```bash
   npm run install:all
   ```

2. **Configure environment variables:**

   Copy the example files to `.env` if they do not exist yet:

   ```bash
   # On Windows PowerShell
   Copy-Item client/.env.example client/.env
   Copy-Item server/.env.example server/.env

   # On macOS / Linux
   cp client/.env.example client/.env
   cp server/.env.example server/.env
   ```

   Update `server/.env` if you are using MongoDB Atlas (`MONGODB_URI=...`).

3. **Seed sample data (optional):**

   ```bash
   npm run seed
   ```

4. **Start development servers (client on `:5173`, server on `:5000`):**

   ```bash
   npm run dev
   ```

   Open [http://localhost:5173](http://localhost:5173) — the Home page will check `/api/health` and show `Backend: connected` when the API is reachable.

5. **Build for production:**

   ```bash
   npm run build
   ```

## API Endpoints

Base URL in development: `http://localhost:5000/api` (proxied from `http://localhost:5173/api` by Vite).

### `GET /api/health`

Health check for server uptime.

```bash
curl http://localhost:5000/api/health
```

Example response:

```json
{
  "status": "ok",
  "uptime": 12.34,
  "timestamp": "2026-12-07T09:15:00.000Z"
}
```

### `POST /api/contact`

Submit a contact message (rate-limited to 5 requests per 15 minutes per IP).

```bash
curl -X POST http://localhost:5000/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Aditi Sharma",
    "email": "aditi@example.com",
    "subject": "Workshop Query",
    "message": "When is the next Azure session?"
  }'
```

### `GET /api/events`

Returns all events sorted by date descending.

```bash
curl http://localhost:5000/api/events
```

### `GET /api/reviews`

Returns all reviews ordered by `order` ascending.

```bash
curl http://localhost:5000/api/reviews
```

### `GET /api/team`

Returns all team members.

```bash
curl http://localhost:5000/api/team
```

## How to Add a New API Route

1. **Model (`server/src/models/`):** Create a Mongoose schema and export the model if the route persists data.
2. **Controller (`server/src/controllers/`):** Export controller functions wrapped in `asyncHandler` from `../utils/asyncHandler`. Validate inputs with `zod` where applicable.
3. **Router (`server/src/routes/`):** Create an Express `Router`, map HTTP methods/paths to controller functions, and export it.
4. **Mount (`server/src/routes/index.ts` or `server/src/app.ts`):** Register the router under `/api/<resource>`.

## How to Add a New Page / Desktop Window

1. **Asset (`client/src/assets/`):** Place the transparent PNG icon (e.g., `icon-gallery.png`) in `client/src/assets/`.
2. **Config (`client/src/config/windows.config.ts`):** Import the icon, add its id to `WindowId`, and append `{ id, label, route, iconSrc, windowTitle, placeholderBody }` to `DESKTOP_WINDOWS`. This automatically registers the icon on the desktop and in the Start menu.
3. **Page Component (`client/src/pages/`):** Create a `.tsx` component (e.g., `Gallery.tsx`) wrapped in `DesktopWindowLayout`.
4. **Route (`client/src/App.tsx`):** Add `<Route path="/gallery" element={<Gallery />} />` inside `<Routes>` above the `*` catch-all route.
5. **API Helper (`client/src/services/api.ts`):** If the page fetches backend data, add a typed function using the shared `api` Axios instance.

## Alignment Helper (`?overlay=1`)

During development (`npm run dev`), visit `http://localhost:5173/?overlay=1` to overlay `client/public/reference.jpg` at 50% opacity (`pointer-events: none; object-fit: fill`) across the viewport to compare icon, label, and taskbar alignment.

