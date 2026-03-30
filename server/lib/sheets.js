const { google } = require('googleapis');

const HEADERS = {
  Players: ['Name'],
  TTR: ['session_id', 'date', 'duration_minutes', 'player', 'score', 'winner', 'longest_route_length', 'longest_route_holder'],
  Catan: ['session_id', 'date', 'duration_minutes', 'player', 'victory_points', 'winner', 'longest_road_holder', 'longest_road_length', 'largest_army_holder', 'largest_army_size'],
  Sequence: ['session_id', 'date', 'duration_minutes', 'players_present', 'winners'],
};

function getAuth() {
  const decoded = Buffer.from(process.env.JSON_KEY_BASE_64, 'base64').toString('utf8');
  const credentials = JSON.parse(decoded);
  return new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
}

async function readSheet(range) {
  const auth = getAuth();
  const sheets = google.sheets({ version: 'v4', auth });
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: process.env.SHEET_ID,
    range,
  });
  return res.data.values || [];
}

async function appendRows(range, rows) {
  const auth = getAuth();
  const sheets = google.sheets({ version: 'v4', auth });
  await sheets.spreadsheets.values.append({
    spreadsheetId: process.env.SHEET_ID,
    range,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: rows },
  });
}

// Read a sheet and return array of objects using first row as headers
async function readSheetAsObjects(sheetName) {
  const rows = await readSheet(sheetName);
  if (rows.length < 2) return [];
  const headers = rows[0];
  return rows.slice(1).map(row =>
    Object.fromEntries(headers.map((h, i) => [h, row[i] ?? '']))
  );
}

// Write headers to row 1 if the sheet is empty
async function initializeSheets() {
  for (const [sheetName, headers] of Object.entries(HEADERS)) {
    try {
      const rows = await readSheet(`${sheetName}!A1:Z1`);
      if (rows.length === 0) {
        await appendRows(`${sheetName}!A1`, [headers]);
        console.log(`✓ Initialized headers for tab: ${sheetName}`);
      }
    } catch (err) {
      console.error(`✗ Could not initialize tab "${sheetName}": ${err.message}`);
    }
  }
}

module.exports = { readSheet, appendRows, readSheetAsObjects, initializeSheets };
