# MLSC Website — Cummins College of Engineering for Women, Pune

Official club website for the **Microsoft Learn Student Club (MLSC), CCEW Pune**, featuring a retro Windows XP desktop frontend and a lightweight Express API for contact form email delivery.

## Tech Stack

- **Frontend:** React, Vite, TypeScript, React Router, Axios (plain CSS, no database)
- **Backend:** Node.js, Express, TypeScript, Nodemailer (SMTP), Zod, Helmet, Morgan, CORS, express-rate-limit
- **Database:** None (club content lives in typed static TypeScript files under `client/src/data/`)
- **Tooling:** ESLint, Prettier, `concurrently`, `tsx`

## Folder Structure

```text
mlsc-website/
├── client/                      # React + Vite + TS frontend
│   ├── public/                  # Dev-only reference.jpg for ?overlay=1
│   ├── src/
│   │   ├── assets/              # Pixel icons, wallpaper, cursors
│   │   ├── components/          # Desktop, DesktopIcon, Taskbar, StartMenu, Clock, WindowFrame
│   │   ├── config/              # windows.config.ts (desktop icon & route registry)
│   │   ├── data/                # Static typed data (events.ts, reviews.ts, team.ts, achievements.ts)
│   │   ├── hooks/
│   │   ├── pages/               # SectionPage.tsx, NotFound.tsx
│   │   ├── services/            # api.ts (getHealth, sendContactMessage)
│   │   ├── styles/              # global.css
│   │   ├── types/               # Shared frontend TypeScript types
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
├── server/                      # Minimal Express + TS backend (health + contact email)
│   ├── src/
│   │   ├── config/              # env.ts (Zod env validation)
│   │   ├── controllers/         # healthController.ts, contactController.ts
│   │   ├── middleware/          # errorHandler.ts, notFound.ts, rateLimiter.ts
│   │   ├── routes/              # healthRoutes.ts, contactRoutes.ts, index.ts
│   │   ├── services/            # mailer.ts (Nodemailer SMTP transport)
│   │   ├── utils/               # AppError.ts, asyncHandler.ts
│   │   ├── app.ts               # Express app configuration
│   │   └── server.ts            # HTTP server startup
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

   Fill in your SMTP credentials in `server/.env` if you want `POST /api/contact` to send emails:

   | Variable | Description | Default / Example |
   | --- | --- | --- |
   | `PORT` | Backend HTTP port | `5000` |
   | `CLIENT_URL` | Allowed CORS origin | `http://localhost:5173` |
   | `NODE_ENV` | Runtime mode | `development` |
   | `SMTP_HOST` | SMTP server host | e.g. `smtp.gmail.com` or `smtp.office365.com` |
   | `SMTP_PORT` | SMTP port (`465` uses TLS, `587` uses STARTTLS) | `587` |
   | `SMTP_USER` | SMTP login username / email | `your-smtp-user` |
   | `SMTP_PASS` | SMTP password or app password | `your-smtp-app-password` |
   | `CONTACT_TO` | Club inbox receiving contact submissions | `mlsc@cumminscollege.ac.in` |
   | `CONTACT_FROM` | Sender header (falls back to `SMTP_USER` if empty) | `"MLSC Website <noreply@example.com>"` |

   *(If SMTP credentials are omitted in development, the server logs a warning and starts normally; `POST /api/contact` responds with `503` until configured. All content pages work even with the backend stopped.)*

3. **Start development servers (client on `:5173`, server on `:5000`):**

   ```bash
   npm run dev
   ```

   To run only the frontend: `npm run dev:client`.

4. **Build for production:**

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
  "timestamp": "2026-12-07T15:30:00.000Z"
}
```

### `POST /api/contact`

Validates the contact payload and emails it to `CONTACT_TO` via Nodemailer (rate-limited to 5 requests per 15 minutes per IP; includes an optional hidden `website` honeypot field that silently returns `201` if filled).

Allowed `subject` values:
- `General Inquiry`
- `Event / Workshop`
- `Sponsorship / Collaboration`
- `Membership`
- `Feedback`

```bash
curl -X POST http://localhost:5000/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Aditi Sharma",
    "email": "aditi@example.com",
    "subject": "Event / Workshop",
    "message": "When is the next Azure workshop scheduled?"
  }'
```

Example response (`201 Created`):

```json
{
  "success": true
}
```

## How to Add an Event, Review, Team Member, or Achievement

All club content is stored as typed TypeScript arrays in `client/src/data/`:

- **Events:** Edit `client/src/data/events.ts` (`EVENTS_DATA`) — add an `EventItem` with `{ id, title, description, date, type: 'past' | 'upcoming', coverImage?, media? }`.
- **Reviews:** Edit `client/src/data/reviews.ts` (`REVIEWS_DATA`) — add a `ReviewItem` with `{ id, author, role, text }`.
- **Team Members:** Edit `client/src/data/team.ts` (`TEAM_DATA`) — add a `TeamMember` with `{ id, name, role, team, photoUrl?, qa: [{ question, answer }] }`.
- **Achievements:** Edit `client/src/data/achievements.ts` (`ACHIEVEMENTS_DATA`) — add an `AchievementItem` with `{ id, title, description, date, image? }`.

Type definitions for all entries live in `client/src/types/content.ts`.

## How to Add a New Desktop Window

1. **Asset (`client/src/assets/`):** Place the transparent PNG icon (e.g., `icon-gallery.png`) in `client/src/assets/`.
2. **Config (`client/src/config/windows.config.ts`):** Import the icon, add its id to `WindowId`, and append `{ id, label, route, iconSrc, windowTitle, placeholderBody }` to `DESKTOP_WINDOWS`. This automatically registers the icon on the desktop, in the Start menu, and in `client/src/App.tsx`.

## Alignment Helper (`?overlay=1`)

During development (`npm run dev`), visit `http://localhost:5173/?overlay=1` to overlay `client/public/reference.jpg` at 50% opacity (`pointer-events: none; object-fit: fill`) across the viewport to compare alignment.
