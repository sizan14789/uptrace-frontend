# Uptrace Frontend

Next.js (App Router) frontend for **Uptrace**.

## Environment Variables

Copy `.env.example` to `.env.local` for local development or configure in your hosting provider:

```env
API_URL=https://your-uptrace-backend.example.com
```

- `API_URL` is used server-side by `next.config.ts` (`/api/*` rewrites) and `src/proxy.ts` (session check against `GET /auth/me`).
- Because `/api/*` is proxied through Next.js on the same origin, `HttpOnly` session cookies work without cross-origin cookie issues.
- In production (`ENV=prod` on the backend), the backend sets `Secure` on the session cookie, so the frontend must be served over **HTTPS**.

## Local Development

```bash
npm install
npm run dev
```

## Production Build & Start

```bash
npm run lint
npm run build
npm run start
```
