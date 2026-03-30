# Board Nights — Setup Guide

## 1. Google Sheet setup

Create a new Google Spreadsheet and add **4 tabs** with exact names and headers:

### Tab: `Players`
| Name |
|------|
| Sahil |
| Zinnia |
| Manthan |
| Kriti |

### Tab: `TTR`
| session_id | date | duration_minutes | player | score | winner | longest_route_length | longest_route_holder |
|---|---|---|---|---|---|---|---|

### Tab: `Catan`
| session_id | date | duration_minutes | player | victory_points | winner | longest_road_holder | longest_road_length | largest_army_holder | largest_army_size |
|---|---|---|---|---|---|---|---|---|---|

### Tab: `Sequence`
| session_id | date | duration_minutes | players_present | winners |
|---|---|---|---|---|

> Headers must be in row 1, exactly as shown above.

---

## 2. Service Account credentials

Since you already have a `JSON_KEY_BASE_64` from a previous project, you can reuse it directly — no new keys needed as long as the service account has access to this new Sheet.

If you need to generate it fresh:
1. Go to [Google Cloud Console](https://console.cloud.google.com) → your existing project
2. **IAM & Admin → Service Accounts** → click your service account → **Keys** → **Add Key → JSON**
3. Download the JSON file, then base64-encode it:
   ```bash
   base64 -i service-account.json | tr -d '\n'
   ```
4. Paste the output as `JSON_KEY_BASE_64` in `.env`

5. **Share your Google Sheet** with the service account email (Editor access)

6. Copy the **Spreadsheet ID** from the Sheet URL:
   `https://docs.google.com/spreadsheets/d/SPREADSHEET_ID_HERE/edit`
   → paste into `SHEET_ID` in `.env`

---

## 3. Fill in .env

Open `.env` in the project root and fill in:

```
SHEET_ID=your_sheet_id
JSON_KEY_BASE_64=your_base64_encoded_json
PORT=3001
```

---

## 4. Run locally

```bash
# Terminal 1 — backend
cd server
npm install
npm run dev

# Terminal 2 — frontend
cd client
npm install
npm run dev
```

Frontend: http://localhost:5173
Backend:  http://localhost:3001

---

## 5. Deploy to Render

### Backend (Web Service)
- Root directory: `server`
- Build command: `npm install`
- Start command: `node server.js`
- Add environment variables from `.env` in the Render dashboard

### Frontend (Static Site)
- Root directory: `client`
- Build command: `npm run build`
- Publish directory: `dist`
- Add env variable: `VITE_API_URL=https://your-backend.onrender.com`

> For production, update `vite.config.js` proxy or set `VITE_API_URL` and use it in axios calls.
