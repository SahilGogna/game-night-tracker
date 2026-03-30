const express = require('express');
const router = express.Router();
const { randomUUID } = require('crypto');
const { appendRows, readSheetAsObjects } = require('../lib/sheets');

// POST /sessions — log a new session
router.post('/', async (req, res) => {
  try {
    const { game, date, duration_minutes } = req.body;
    const sessionId = randomUUID();

    if (game === 'TTR') {
      await logTTR(req.body, sessionId);
    } else if (game === 'Catan') {
      await logCatan(req.body, sessionId);
    } else if (game === 'Sequence') {
      await logSequence(req.body, sessionId);
    } else {
      return res.status(400).json({ error: 'Unknown game type.' });
    }

    res.json({ success: true, session_id: sessionId });
  } catch (err) {
    console.error('Error logging session:', err.message);
    res.status(500).json({ error: 'Could not log session.' });
  }
});

async function logTTR(body, sessionId) {
  const {
    date, duration_minutes, players,
    scores, winners,
    longest_route_length, longest_route_holder,
  } = body;

  const rows = players.map(player => [
    sessionId,
    date,
    duration_minutes,
    player,
    scores[player] ?? '',
    winners.includes(player) ? 'TRUE' : 'FALSE',
    longest_route_length,
    longest_route_holder,
  ]);

  await appendRows('TTR', rows);
}

async function logCatan(body, sessionId) {
  const {
    date, duration_minutes, players,
    victory_points, winners,
    longest_road_holder, longest_road_length,
    largest_army_holder, largest_army_size,
  } = body;

  const rows = players.map(player => [
    sessionId,
    date,
    duration_minutes,
    player,
    victory_points[player] ?? '',
    winners.includes(player) ? 'TRUE' : 'FALSE',
    longest_road_holder,
    longest_road_length,
    largest_army_holder,
    largest_army_size,
  ]);

  await appendRows('Catan', rows);
}

async function logSequence(body, sessionId) {
  const { date, duration_minutes, players, winners } = body;
  const rows = [[
    sessionId,
    date,
    duration_minutes,
    players.join(', '),
    winners.join(', '),
  ]];
  await appendRows('Sequence', rows);
}

// GET /sessions — all sessions across all games, combined and sorted
router.get('/', async (req, res) => {
  try {
    const [ttrRows, catanRows, seqRows] = await Promise.all([
      readSheetAsObjects('TTR'),
      readSheetAsObjects('Catan'),
      readSheetAsObjects('Sequence'),
    ]);

    const ttrSessions = groupBySession(ttrRows, 'TTR');
    const catanSessions = groupBySession(catanRows, 'Catan');
    const seqSessions = seqRows.map(r => ({
      session_id: r.session_id,
      game: 'Sequence',
      date: r.date,
      duration_minutes: Number(r.duration_minutes),
      players: r.players_present ? r.players_present.split(', ') : [],
      winners: r.winners ? r.winners.split(', ') : [],
      rows: [r],
    }));

    const all = [...ttrSessions, ...catanSessions, ...seqSessions]
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    res.json({ sessions: all });
  } catch (err) {
    console.error('Error reading sessions:', err.message);
    res.status(500).json({ error: 'Could not read sessions.' });
  }
});

function groupBySession(rows, game) {
  const map = {};
  for (const row of rows) {
    const id = row.session_id;
    if (!map[id]) {
      map[id] = {
        session_id: id,
        game,
        date: row.date,
        duration_minutes: Number(row.duration_minutes),
        players: [],
        winners: [],
        rows: [],
      };
    }
    map[id].players.push(row.player);
    if (row.winner === 'TRUE') map[id].winners.push(row.player);
    map[id].rows.push(row);
  }
  return Object.values(map);
}

module.exports = router;
