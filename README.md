# Uptrace Frontend

Web interface for **Uptrace**, a personal HTTP uptime monitoring service. Built with **Next.js (App Router)**, **React**, and **TypeScript** using a white-and-blue design system, `HttpOnly` cookie authentication, and a server-side API proxy.

## Features

- **Session Authentication (`/login`)** — Password login backed by an `HttpOnly` session cookie, with server-side route protection via Next.js Proxy middleware and client-side `401` handling.
- **Monitor Dashboard (`/`)** — Summary strip (`Total`, `Up`, `Down`), responsive monitor cards showing status badges (`UP`, `DOWN`, `Never checked`), `Paused` tags, relative last-checked timestamps, check intervals in minutes, and one-click deletion.
- **Create Monitor (`/create`)** — Form for name, URL, check interval (seconds with live minute preview), and request timeout (ms), with client-side and server-side validation toasts.
- **Monitor Detail & History (`/monitors/[id]`)** — Full monitor summary, **Pause / Resume** toggle, delete action, and up to 50 recent check results showing status, HTTP status code, error details, and relative timestamps.
- **Manual Actions** — Trigger immediate active checks (`Check now`) and test alert emails (`Send demo mail`) directly from the dashboard.
- **Top Toast Notifications** — Drop-in toast feedback at the top of the viewport for mutations, validation errors, and failed requests.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16.4.6 (App Router, Turbopack) |
| UI Library | React 19.3.0 |
| Language | TypeScript 5 |
| Typography | `Inter` & `JetBrains Mono` (`next/font/google`) |
| Styling | CSS Custom Properties (`src/app/globals.css`) |
| Linting | ESLint (`eslint-config-next`) |

## Project Structure

```text
uptrace-frontend/
├── next.config.ts                  # /api/* rewrites & trailing-slash handling
├── .env.example                    # Environment variable template
├── package.json
└── src/
    ├── proxy.ts                    # Route protection (checks /auth/me)
    ├── app/
    │   ├── globals.css             # White & blue theme, layout, animations
    │   ├── layout.tsx              # Root layout (fonts + ToastProvider)
    │   ├── (auth)/
    │   │   ├── layout.tsx          # Minimal centered auth layout
    │   │   └── login/page.tsx      # Password login page
    │   └── (main)/
    │       ├── layout.tsx          # Sticky header + main container + footer
    │       ├── page.tsx            # Dashboard (/)
    │       ├── create/page.tsx     # Create monitor (/create)
    │       └── monitors/[id]/
    │           └── page.tsx        # Monitor detail & check history
    ├── components/
    │   ├── MonitorCard.tsx         # Dashboard monitor card
    │   ├── Spinner.tsx             # Loading spinner
    │   ├── StatusBadge.tsx         # UP / DOWN / Never checked badge
    │   └── Toast.tsx               # Top toast context & renderer
    └── lib/
        ├── api.ts                  # fetch wrapper (/api prefix, 401 redirect)
        ├── time.ts                 # Relative time & interval formatters
        └── types.ts                # Shared TypeScript interfaces
```

## Architecture & Auth Flow

### Same-Origin API Proxy
All browser requests go to `/api/*` on the frontend origin and are proxied to the FastAPI backend via `rewrites()` in `next.config.ts`. This keeps `HttpOnly` session cookies same-origin and avoids cross-origin cookie or CORS issues.

`skipTrailingSlashRedirect: true` is enabled alongside explicit `/api/monitors` and `/api/monitors/` rewrites so FastAPI's trailing-slash routes (`GET /monitors/`, `POST /monitors/`) do not trigger `307` redirects in production.

### Route Protection
1. **Server-side (`src/proxy.ts`)**: Intercepts page requests, reads the `session` cookie, and validates it against `GET ${API_URL}/auth/me`.
   - Unauthenticated requests to protected routes redirect to `/login`.
   - Authenticated requests to `/login` redirect to `/`.
2. **Client-side (`src/lib/api.ts`)**: Any `401` response from `/api/*` redirects the browser to `/login`.

## Pages & Backend Endpoints

| Route | Purpose | Backend Endpoints Used |
|---|---|---|
| `/login` | Sign in with password | `GET /auth/me`, `POST /auth/login` |
| `/` | Monitor grid & manual actions | `GET /monitors/`, `DELETE /monitors/{id}`, `GET /record`, `GET /mail` |
| `/create` | Create a new monitor | `POST /monitors/` |
| `/monitors/[id]` | Monitor detail, pause/resume, history | `GET /monitors/{id}`, `GET /monitors/{id}/history`, `PATCH /monitors/{id}`, `DELETE /monitors/{id}` |

## Environment Variables

Copy `.env.example` to `.env.local` for local development, or configure the variable in your hosting provider:

```env
API_URL=http://localhost:8000
```

- `API_URL` (or `NEXT_PUBLIC_API_URL` as a fallback) sets the FastAPI backend base URL without a trailing slash.
- Defaults to `http://localhost:8000` if unset.

## Getting Started

### Prerequisites
- Node.js 20+ and npm
- A running `uptrace-python` backend instance

### Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Lint & Production Build

```bash
npm run lint
npm run build
npm run start
```

## Deployment Notes

1. Set `API_URL` in your hosting platform (e.g., Vercel, Render, Railway) to your deployed backend URL (e.g., `https://api.example.com`).
2. Serve the frontend over **HTTPS** when the backend runs with `ENV=prod`, since the backend sets the `Secure` flag on the `HttpOnly` session cookie.
3. Ensure `FRONTEND_URL` on the backend matches your deployed frontend origin if direct browser requests are ever made.
