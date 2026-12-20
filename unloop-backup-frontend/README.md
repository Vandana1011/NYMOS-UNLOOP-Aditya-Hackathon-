# UNLOOP — Digital Influence Investigation & Protection System

Frontend application for **UNLOOP**, built by **Team NYMOS** at **Aditya Degree Women’s College**.

This repository uses a strict **integration-first architecture** designed to drop directly into the team GitHub repository alongside Vandana’s Python FastAPI backend, Oracle Database, and the team’s AI intelligence engines. It runs as standard React + Vite + TypeScript with zero dependency on Google AI Studio.

For the full API contract, service mapping, auth flow, backend requirements, and testing checklist, see **[INTEGRATION.md](./INTEGRATION.md)**.

## Tech Stack

- React 19 + Vite + TypeScript
- Tailwind CSS v4 + modular editorial CSS tokens
- GSAP + ScrollTrigger (with `prefers-reduced-motion` static fallbacks)
- React Router DOM
- Lucide React icons
- Vitest + React Testing Library

## Project Structure

```text
├── public/
│   ├── assets/aistudio/          # Official source UNLOOP artwork
│   ├── assets/images/            # Extracted transparent symbol asset
│   └── manifest.json
├── src/
│   ├── components/
│   │   ├── auth/                 # Split-screen login & signup components
│   │   ├── common/               # BrandLogo, Button
│   │   ├── homepage/             # Hero, Discover, HowItWorks, AnimatedRoadmap, etc.
│   │   ├── layout/               # Navbar, Footer
│   │   └── welcome/              # Canvas particle logo & welcome content
│   ├── config/                   # theme.ts, navigation.ts
│   ├── constants/                # roadmapContent.ts
│   ├── context/                  # AuthContext.tsx, InvestigationContext.tsx
│   ├── hooks/                    # useAuth, useReducedMotion, useScrollAnimation, useWelcomeAnimation
│   ├── i18n/                     # Multilingual dictionaries (en, te, hi)
│   ├── pages/                    # HomePage, Auth pages, WelcomePage, PlaceholderPage
│   ├── routes/                   # AppRoutes.tsx, ProtectedRoute.tsx
│   ├── services/                 # apiClient + auth, investigation, intelligence, diary, decision services
│   ├── styles/                   # globals, homepage, animations, responsive, auth, welcome
│   ├── types/                    # index.ts, auth.ts, api.types.ts, animation.ts
│   ├── utils/                    # authValidation.ts, particleEngine.ts
│   ├── App.tsx
│   └── main.tsx
├── tests/
│   ├── AuthPages.test.tsx
│   ├── BackendIntegration.test.tsx
│   ├── HomePage.test.tsx
│   ├── Navbar.test.tsx
│   ├── Translations.test.tsx
│   ├── WelcomePage.test.tsx
│   └── setup.ts
├── .env.example
├── INTEGRATION.md
├── bun.lock
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Quick Start

1. Install dependencies (uses included `bun.lock`, or `npm install`):

   ```bash
   bun install
   ```

2. Configure environment variables (optional during UI-only preview):

   ```bash
   cp .env.example .env
   ```

   Set `VITE_API_BASE_URL` (no trailing slash) when connecting to the FastAPI backend. Never place secrets, Oracle credentials, or AI keys in frontend environment variables.

3. Run the app:

   ```bash
   npm run dev
   ```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts Vite development server on port 3000 |
| `npm run build` | Creates standalone production build in `dist/` |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) |
| `npm test` | Runs Vitest unit, contract, and translation tests |

## Confirmed Endpoints & Architecture Highlights

- Single transport layer: `src/services/apiClient.ts` (zero direct `fetch` calls inside UI components).
- Confirmed endpoints (trailing slashes preserved): `POST /auth/register`, `POST /auth/login`, `GET /health`, `GET /protected`, `POST/GET /investigations/`, `GET /investigations/{investigation_id}`, `POST /intelligence/analyze`, `POST/GET /diary/`, `POST/GET /decisions/`.
- Multilingual dictionaries ready in `src/i18n/locales/` for English (`en`), Telugu (`te`), and Hindi (`hi`).
- Default template packages (`@google/genai`, `express`, `dotenv`, `tsx`) are **not imported anywhere in `src/`**.

See **[INTEGRATION.md](./INTEGRATION.md)** for full schemas, CORS requirements, unsupported features, and integration testing steps.

## Development Preview Mode (Dev-Only)

When running locally with `npm run dev`, a subtle **Developer Preview** button appears in the bottom-right corner of the public homepage.

- Opens `/preview/welcome` to play the full animated UNLOOP logo sequence using the original artwork.
- Clicking **Start Investigation** navigates to `/preview/investigation` and lets you inspect the scan-first flow (**Scan & Extract** → editable **Extracted Information** panel), sidebar sections, responsive layout, mobile drawer, language switcher (`en` / `te` / `hi`), tabs, inputs, and local image/packaging previews.
- Includes **Inspect Empty Report** and lazy-loaded **Preview Fictional Sample Report** controls strictly inside dev mode to review the 8-section report layout with prominent fictional disclaimers (never stored in shared state).
- Displays a persistent banner: **`Development Preview — Backend Not Connected.`**
- Creates **no** fake JWT tokens, **no** fake login sessions, and **no** fake authenticated users.
- Makes **no** calls to protected backend APIs and disables live investigation/save submission.
- Actual `/welcome` and `/app/*` routes remain strictly protected by `ProtectedRoute`.
- Preview routes, the fictional sample report, and the homepage button are gated behind `import.meta.env.DEV` and are completely excluded from production builds (`npm run build`).

## Routes

- `/` — Public homepage
- `/login` — Split-screen Login experience
- `/signup` — Split-screen Sign Up experience
- `/forgot-password` — Backend-pending placeholder
- `/reset-password` — Backend-pending placeholder
- `/verify-email` — Backend-pending placeholder
- `/terms` — Temporary Terms of Use placeholder
- `/privacy` — Temporary Privacy Policy placeholder
- `/welcome` — Protected post-authentication Welcome route
- `/app/investigation` — Protected scan-first Investigation workspace and unified 8-section report

## Credits

**Made by Team NYMOS**  
**Aditya Degree Women’s College**  
© 2026 UNLOOP. All rights reserved.
