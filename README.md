# MD Genuine POS

Point-of-sale and inventory management web application built with React, TypeScript, and Vite.

## Tech Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- React Router v7
- Zustand + TanStack Query + Axios
- React Hook Form, Recharts, TipTap, jsPDF, SheetJS (`xlsx`)

## Getting Started

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Environment Variables

See `.env.example`:

- `VITE_API_BASE_URL` — Backend API base URL (default: `/api`)
- `VITE_PREVIEW_MODE` — Set to `true` locally to enable preview/role-switching helpers; keep `false` in production

## Project Structure

```text
src/
├── components/     # Shared UI primitives, layout shell, and reusable widgets
├── constants/      # Navigation and app-wide constants
├── hooks/          # Reusable hooks (debounce, disclosure, clipboard, shortcuts)
├── lib/            # Axios client, query client, export helpers, sanitization
├── modules/        # Feature modules (auth, dashboard, inventory, products, staff)
├── routes/         # App router and module route composition
└── stores/         # Global UI state
```

Each feature module under `src/modules/<module>/` owns its `components/`, `constants/`, `pages/`, `routes.tsx`, `stores/`, `types/`, and barrel `index.ts`.

## Scripts

- `npm run dev` — Start the Vite dev server
- `npm run build` — Type-check (`tsc -b`) and build for production
- `npm run lint` — Run ESLint
- `npm run preview` — Preview the production build locally
