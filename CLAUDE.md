# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Frontend (from `client/`)
```bash
npm run dev       # Start Vite dev server (localhost:5173)
npm run build     # Production build to dist/
npm run lint      # ESLint
npm run preview   # Preview production build
```

### Backend (from `server/`)
```bash
npm run dev       # Start with --watch (hot reload)
npm start         # Start without hot reload
```

### Running Locally
Both servers must run simultaneously. Frontend dev server proxies `/players`, `/sessions`, `/stats` to `http://localhost:3001`.

## Environment Variables

Copy `.env.example` to `.env` in the root (server loads from parent directory):
```
SHEET_ID=<google-spreadsheet-id>
JSON_KEY_BASE_64=<base64-encoded-service-account-json>
PORT=3001
```

Frontend uses `VITE_API_URL` env var in production (Render deployment); empty string falls back to Vite proxy for local dev.

## Architecture

**Stack**: React 18 + Vite + Tailwind + Recharts (frontend) / Node.js + Express (backend) / Google Sheets (database)

**Database schema** — four Google Sheets tabs:
- `Players`: Name
- `TTR`: session_id, date, duration_minutes, player, score, winner, longest_route_length, longest_route_holder
- `Catan`: session_id, date, duration_minutes, player, victory_points, winner, longest_road_holder, longest_road_length, largest_army_holder, largest_army_size
- `Sequence`: session_id, date, duration_minutes, players_present (comma-sep), winners (comma-sep)

**Data flow**:
1. `SheetDataContext` wraps the entire app and fetches `/stats/all`, `/players`, `/sessions` in parallel on mount
2. All pages read from context via `useSheetData()` hook — no per-page fetching
3. `refresh()` from context re-fetches everything (called after logging a session)

**Key backend files**:
- `server/lib/sheets.js` — Google Sheets auth and helper functions (`readSheet`, `appendRows`, `readSheetAsObjects`, `initializeSheets`)
- `server/routes/stats.js` — Single `GET /stats/all` endpoint that computes all analytics (leaderboard, nemesis, rivalry, records, trends, deep stats) in one call
- `server/routes/sessions.js` — `POST /sessions` handles all three games with game-specific row shapes; `GET /sessions` groups rows by session_id

**Frontend structure**:
- `client/src/pages/` — Route-level components (Dashboard, LogSession, Sessions, Stats, Players, Games)
- `client/src/context/SheetDataContext.jsx` — Global data store
- `client/src/components/` — Reusable UI (PageHeader, Layout, MetricCard, LeaderboardRow, PlayerAvatar, GameBadge, etc.)
- Custom Tailwind colors: `purple-primary` (#7622D7), plus teal, coral, amber palette defined in `tailwind.config.js`

## Deployment

Hosted on Render:
- **Backend**: Web Service running `npm start` from `server/`
- **Frontend**: Static Site with build command `npm run build` from `client/`, publish dir `dist/`
- The `VITE_API_URL` env var on Render points to the backend service URL
