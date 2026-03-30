# Board Nights

A game night tracker for Ticket to Ride, Catan, and Sequence. Logs sessions, tracks player stats, and shows a live dashboard — all backed by Google Sheets.

## Tech stack

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Node.js + Express
- **Data**: Google Sheets (via Service Account)
- **Hosting**: Render (backend as Web Service, frontend as Static Site)

## Local setup

### 1. Google Sheet

Create a new Google Spreadsheet with 4 tabs:

**Players**
| Name |
|------|

**TTR**
| session_id | date | duration_minutes | player | score | winner | longest_route_length | longest_route_holder |

**Catan**
| session_id | date | duration_minutes | player | victory_points | winner | longest_road_holder | longest_road_length | largest_army_holder | largest_army_size |

**Sequence**
| session_id | date | duration_minutes | players_present | winners |

### 2. Google Cloud service account

1. Go to [Google Cloud Console](https://console.cloud.google.com) and open your project
2. Navigate to **IAM & Admin → Service Accounts** → select your service account → **Keys → Add Key → JSON**
3. Download the JSON file and base64 encode it:
   ```bash
   base64 -i service-account.json | tr -d '\n'
   ```
4. Share your Google Sheet with the service account email (Editor access)
5. Copy the Spreadsheet ID from the Sheet URL

### 3. Environment variables

Copy `.env.example` to `.env` in the project root and fill it in:

```
SHEET_ID=your_spreadsheet_id
JSON_KEY_BASE_64=your_base64_encoded_service_account_json
PORT=3001
```

### 4. Run locally

```bash
# Terminal 1 - backend
cd server
npm install
npm run dev

# Terminal 2 - frontend
cd client
npm install
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## Deploying to Render

No Docker needed. Deploy the backend and frontend as two separate Render services.

### Backend (Web Service)

| Setting | Value |
|---|---|
| Root directory | `server` |
| Build command | `npm install` |
| Start command | `node server.js` |
| Environment variables | `SHEET_ID`, `JSON_KEY_BASE_64`, `PORT` |

### Frontend (Static Site)

| Setting | Value |
|---|---|
| Root directory | `client` |
| Build command | `npm install && npm run build` |
| Publish directory | `dist` |
| Environment variable | `VITE_API_URL=https://your-backend.onrender.com` |

> Set `VITE_API_URL` to the URL of your deployed backend service on Render. Leave it empty for local dev — the Vite proxy handles routing automatically.
