const express = require('express');
const router = express.Router();
const { readSheetAsObjects } = require('../lib/sheets');

// GET /stats/all — everything the frontend needs in one call
router.get('/all', async (req, res) => {
  try {
    const [playerRows, ttrRows, catanRows, seqRows] = await Promise.all([
      readSheetAsObjects('Players'),
      readSheetAsObjects('TTR'),
      readSheetAsObjects('Catan'),
      readSheetAsObjects('Sequence'),
    ]);

    const players = playerRows.map(r => r.Name).filter(Boolean);

    const overview = buildOverview(players, ttrRows, catanRows, seqRows);
    const playerStats = buildPlayerStats(players, ttrRows, catanRows, seqRows);
    const gameStats = buildGameStats(ttrRows, catanRows, seqRows);
    const sessions = buildSessions(ttrRows, catanRows, seqRows);
    const deepStats = buildDeepStats(players, ttrRows, catanRows, seqRows);

    res.json({ players, overview, playerStats, gameStats, sessions, deepStats });
  } catch (err) {
    console.error('Error building stats:', err.message);
    res.status(500).json({ error: 'Could not load stats.' });
  }
});

// ── helpers ──────────────────────────────────────────────────────────────────

function buildOverview(players, ttrRows, catanRows, seqRows) {
  const ttrSessions = uniqueSessions(ttrRows);
  const catanSessions = uniqueSessions(catanRows);
  const seqSessions = uniqueSessions(seqRows, true);

  const totalSessions = ttrSessions.size + catanSessions.size + seqSessions.size;

  // Recent sessions (last 5)
  const all = [
    ...groupSessions(ttrRows, 'TTR'),
    ...groupSessions(catanRows, 'Catan'),
    ...seqRows.map(r => ({
      session_id: r.session_id,
      game: 'Sequence',
      date: r.date,
      duration_minutes: Number(r.duration_minutes),
      players: r.players_present ? r.players_present.split(', ') : [],
      winners: r.winners ? r.winners.split(', ') : [],
      rows: [r],
    })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  const recentSessions = all.slice(0, 5);

  // Overall leaderboard — win points across all games
  const winPoints = {};
  players.forEach(p => (winPoints[p] = 0));
  const totalGamesPerPlayer = {};
  players.forEach(p => (totalGamesPerPlayer[p] = 0));

  for (const row of ttrRows) {
    if (row.player) {
      totalGamesPerPlayer[row.player] = (totalGamesPerPlayer[row.player] || 0) + 1;
      if (row.winner === 'TRUE') winPoints[row.player] = (winPoints[row.player] || 0) + 1;
    }
  }
  for (const row of catanRows) {
    if (row.player) {
      totalGamesPerPlayer[row.player] = (totalGamesPerPlayer[row.player] || 0) + 1;
      if (row.winner === 'TRUE') winPoints[row.player] = (winPoints[row.player] || 0) + 1;
    }
  }
  for (const row of seqRows) {
    const seqPlayers = row.players_present ? row.players_present.split(', ') : [];
    const seqWinners = row.winners ? row.winners.split(', ') : [];
    seqPlayers.forEach(p => {
      totalGamesPerPlayer[p] = (totalGamesPerPlayer[p] || 0) + 1;
    });
    seqWinners.forEach(p => {
      winPoints[p] = (winPoints[p] || 0) + 1;
    });
  }

  const leaderboard = players.map(player => ({
    player,
    wins: winPoints[player] || 0,
    games: totalGamesPerPlayer[player] || 0,
    winRate: totalGamesPerPlayer[player]
      ? Math.round(((winPoints[player] || 0) / totalGamesPerPlayer[player]) * 100)
      : 0,
  })).sort((a, b) => b.winRate - a.winRate || b.wins - a.wins);

  return { totalSessions, totalPlayers: players.length, recentSessions, leaderboard };
}

function buildPlayerStats(players, ttrRows, catanRows, seqRows) {
  return players.map(player => {
    const ttrPlayerRows = ttrRows.filter(r => r.player === player);
    const catanPlayerRows = catanRows.filter(r => r.player === player);
    const seqPlayerRows = seqRows.filter(r =>
      (r.players_present || '').split(', ').includes(player)
    );

    const ttrWins = ttrPlayerRows.filter(r => r.winner === 'TRUE').length;
    const catanWins = catanPlayerRows.filter(r => r.winner === 'TRUE').length;
    const seqWins = seqRows.filter(r => (r.winners || '').split(', ').includes(player)).length;

    const totalGames = ttrPlayerRows.length + catanPlayerRows.length + seqPlayerRows.length;
    const totalWins = ttrWins + catanWins + seqWins;
    const winRate = totalGames ? Math.round((totalWins / totalGames) * 100) : 0;

    // Best game
    const rates = [
      { game: 'TTR', wins: ttrWins, games: ttrPlayerRows.length },
      { game: 'Catan', wins: catanWins, games: catanPlayerRows.length },
      { game: 'Sequence', wins: seqWins, games: seqPlayerRows.length },
    ].filter(g => g.games > 0).map(g => ({ ...g, rate: g.wins / g.games }));
    const bestGame = rates.sort((a, b) => b.rate - a.rate)[0]?.game ?? null;

    // Nemesis: player they lose to most (in TTR/Catan sessions where they played together)
    const nemesis = findNemesis(player, ttrRows, catanRows, seqRows);

    return { player, totalWins, totalGames, winRate, bestGame, nemesis };
  });
}

function findNemesis(player, ttrRows, catanRows, seqRows) {
  const lossesTo = {};

  // For TTR and Catan: in sessions where both played, if player lost and other won
  for (const game of [ttrRows, catanRows]) {
    const sessionMap = {};
    for (const row of game) {
      if (!sessionMap[row.session_id]) sessionMap[row.session_id] = [];
      sessionMap[row.session_id].push(row);
    }
    for (const rows of Object.values(sessionMap)) {
      const playerRow = rows.find(r => r.player === player);
      if (!playerRow || playerRow.winner === 'TRUE') continue;
      const winners = rows.filter(r => r.winner === 'TRUE').map(r => r.player);
      winners.forEach(w => {
        lossesTo[w] = (lossesTo[w] || 0) + 1;
      });
    }
  }

  // Sequence
  for (const row of seqRows) {
    const present = (row.players_present || '').split(', ');
    const winners = (row.winners || '').split(', ');
    if (!present.includes(player) || winners.includes(player)) continue;
    winners.forEach(w => {
      lossesTo[w] = (lossesTo[w] || 0) + 1;
    });
  }

  delete lossesTo[player];
  if (!Object.keys(lossesTo).length) return null;
  return Object.entries(lossesTo).sort((a, b) => b[1] - a[1])[0][0];
}

function buildGameStats(ttrRows, catanRows, seqRows) {
  // TTR
  const ttrStats = (() => {
    if (!ttrRows.length) return {};
    const scores = ttrRows.map(r => ({ player: r.player, score: Number(r.score) })).filter(r => !isNaN(r.score));
    const highScore = scores.reduce((best, r) => r.score > best.score ? r : best, { score: -Infinity, player: null });
    const avgScore = scores.length ? Math.round(scores.reduce((s, r) => s + r.score, 0) / scores.length) : 0;

    const routeLengths = ttrRows.filter(r => r.longest_route_length).map(r => ({
      length: Number(r.longest_route_length),
      holder: r.longest_route_holder,
      date: r.date,
    }));
    const longestRoute = routeLengths.length
      ? routeLengths.reduce((best, r) => r.length > best.length ? r : best)
      : null;

    const totalSessions = uniqueSessions(ttrRows).size;
    return { highScore, avgScore, longestRoute, totalSessions };
  })();

  // Catan
  const catanStats = (() => {
    if (!catanRows.length) return {};
    const vps = catanRows.map(r => ({ player: r.player, vp: Number(r.victory_points) })).filter(r => !isNaN(r.vp));
    const highVP = vps.reduce((best, r) => r.vp > best.vp ? r : best, { vp: -Infinity, player: null });
    const avgVP = vps.length ? Math.round(vps.reduce((s, r) => s + r.vp, 0) / vps.length * 10) / 10 : 0;

    const roadLengths = ttrRows.length ? [] : [];
    const catanRoads = catanRows.filter(r => r.longest_road_length).map(r => ({
      length: Number(r.longest_road_length),
      holder: r.longest_road_holder,
    }));
    const longestRoad = catanRoads.length
      ? catanRoads.reduce((best, r) => r.length > best.length ? r : best)
      : null;

    const armies = catanRows.filter(r => r.largest_army_size).map(r => ({
      size: Number(r.largest_army_size),
      holder: r.largest_army_holder,
    }));
    const largestArmy = armies.length
      ? armies.reduce((best, r) => r.size > best.size ? r : best)
      : null;

    // Fastest win: shortest duration session with a winner
    const sessions = groupSessions(catanRows, 'Catan');
    const fastest = sessions.length
      ? sessions.reduce((best, s) => s.duration_minutes < best.duration_minutes ? s : best)
      : null;

    const totalSessions = uniqueSessions(catanRows).size;
    return { highVP, avgVP, longestRoad, largestArmy, fastest, totalSessions };
  })();

  // Sequence
  const seqStats = (() => {
    if (!seqRows.length) return {};
    const winCounts = {};
    seqRows.forEach(r => {
      (r.winners || '').split(', ').filter(Boolean).forEach(p => {
        winCounts[p] = (winCounts[p] || 0) + 1;
      });
    });
    const mostWins = Object.entries(winCounts).sort((a, b) => b[1] - a[1])[0] ?? null;
    return { mostWins: mostWins ? { player: mostWins[0], wins: mostWins[1] } : null, totalSessions: seqRows.length };
  })();

  return { TTR: ttrStats, Catan: catanStats, Sequence: seqStats };
}

function buildSessions(ttrRows, catanRows, seqRows) {
  const all = [
    ...groupSessions(ttrRows, 'TTR'),
    ...groupSessions(catanRows, 'Catan'),
    ...seqRows.map(r => ({
      session_id: r.session_id,
      game: 'Sequence',
      date: r.date,
      duration_minutes: Number(r.duration_minutes),
      players: r.players_present ? r.players_present.split(', ') : [],
      winners: r.winners ? r.winners.split(', ') : [],
      rows: [r],
    })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));
  return all;
}

function buildDeepStats(players, ttrRows, catanRows, seqRows) {
  // Per-player, per-game win rate
  const perPlayerGame = {};
  players.forEach(player => {
    perPlayerGame[player] = {
      TTR: calcWinRate(ttrRows.filter(r => r.player === player)),
      Catan: calcWinRate(catanRows.filter(r => r.player === player)),
      Sequence: calcSeqWinRate(player, seqRows),
    };
  });

  // TTR score trend per player (chronological sessions)
  const ttrTrend = {};
  const ttrSessionMap = buildSessionMap(ttrRows);
  const ttrSortedSessions = Object.values(ttrSessionMap).sort((a, b) => new Date(a.date) - new Date(b.date));
  players.forEach(player => {
    ttrTrend[player] = ttrSortedSessions
      .filter(s => s.rows.some(r => r.player === player))
      .map(s => {
        const row = s.rows.find(r => r.player === player);
        return { date: s.date, score: Number(row?.score ?? 0) };
      });
  });

  // Catan VP trend per player
  const catanTrend = {};
  const catanSessionMap = buildSessionMap(catanRows);
  const catanSortedSessions = Object.values(catanSessionMap).sort((a, b) => new Date(a.date) - new Date(b.date));
  players.forEach(player => {
    catanTrend[player] = catanSortedSessions
      .filter(s => s.rows.some(r => r.player === player))
      .map(s => {
        const row = s.rows.find(r => r.player === player);
        return { date: s.date, vp: Number(row?.victory_points ?? 0) };
      });
  });

  // Most played game
  const gameCounts = {
    TTR: uniqueSessions(ttrRows).size,
    Catan: uniqueSessions(catanRows).size,
    Sequence: seqRows.length,
  };
  const mostPlayedGame = Object.entries(gameCounts).sort((a, b) => b[1] - a[1])[0]?.[0];

  // Average session duration per game
  const avgDuration = {
    TTR: avgDur(Object.values(buildSessionMap(ttrRows))),
    Catan: avgDur(Object.values(buildSessionMap(catanRows))),
    Sequence: avgDur(seqRows.map(r => ({ duration_minutes: Number(r.duration_minutes) }))),
  };

  // Rivalry (two players who face each other most)
  const rivalry = findRivalry(players, ttrRows, catanRows, seqRows);

  // Longest session ever
  const allSessionsFlat = [
    ...Object.values(buildSessionMap(ttrRows)).map(s => ({ ...s, game: 'TTR' })),
    ...Object.values(buildSessionMap(catanRows)).map(s => ({ ...s, game: 'Catan' })),
    ...seqRows.map(r => ({ game: 'Sequence', date: r.date, duration_minutes: Number(r.duration_minutes), players: (r.players_present || '').split(', ') })),
  ];
  const longestSession = allSessionsFlat.length
    ? allSessionsFlat.reduce((best, s) => s.duration_minutes > best.duration_minutes ? s : best)
    : null;

  // Most dominant win
  const mostDominantTTR = ttrRows.filter(r => r.winner === 'TRUE')
    .map(r => ({ player: r.player, score: Number(r.score), date: r.date }))
    .filter(r => !isNaN(r.score))
    .sort((a, b) => b.score - a.score)[0] ?? null;

  const mostDominantCatan = catanRows.filter(r => r.winner === 'TRUE')
    .map(r => ({ player: r.player, vp: Number(r.victory_points), date: r.date }))
    .filter(r => !isNaN(r.vp))
    .sort((a, b) => b.vp - a.vp)[0] ?? null;

  return {
    perPlayerGame,
    ttrTrend,
    catanTrend,
    gameCounts,
    mostPlayedGame,
    avgDuration,
    rivalry,
    longestSession,
    mostDominantTTR,
    mostDominantCatan,
  };
}

// ── utility functions ──────────────────────────────────────────────────────

function uniqueSessions(rows, isSeq = false) {
  const ids = new Set();
  rows.forEach(r => ids.add(r.session_id));
  return ids;
}

function groupSessions(rows, game) {
  const map = buildSessionMap(rows);
  return Object.values(map).map(s => ({ ...s, game }));
}

function buildSessionMap(rows) {
  const map = {};
  for (const row of rows) {
    const id = row.session_id;
    if (!map[id]) {
      map[id] = {
        session_id: id,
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
  return map;
}

function calcWinRate(playerRows) {
  const games = playerRows.length;
  const wins = playerRows.filter(r => r.winner === 'TRUE').length;
  return { games, wins, winRate: games ? Math.round((wins / games) * 100) : 0 };
}

function calcSeqWinRate(player, seqRows) {
  const games = seqRows.filter(r => (r.players_present || '').split(', ').includes(player)).length;
  const wins = seqRows.filter(r => (r.winners || '').split(', ').includes(player)).length;
  return { games, wins, winRate: games ? Math.round((wins / games) * 100) : 0 };
}

function avgDur(sessions) {
  if (!sessions.length) return 0;
  return Math.round(sessions.reduce((s, r) => s + (Number(r.duration_minutes) || 0), 0) / sessions.length);
}

function findRivalry(players, ttrRows, catanRows, seqRows) {
  const faceoffs = {};

  const countFaceoff = (p1, p2) => {
    const key = [p1, p2].sort().join('|');
    faceoffs[key] = (faceoffs[key] || 0) + 1;
  };

  for (const game of [ttrRows, catanRows]) {
    const sessionMap = buildSessionMap(game);
    for (const session of Object.values(sessionMap)) {
      for (let i = 0; i < session.players.length; i++) {
        for (let j = i + 1; j < session.players.length; j++) {
          countFaceoff(session.players[i], session.players[j]);
        }
      }
    }
  }
  for (const row of seqRows) {
    const present = (row.players_present || '').split(', ');
    for (let i = 0; i < present.length; i++) {
      for (let j = i + 1; j < present.length; j++) {
        countFaceoff(present[i], present[j]);
      }
    }
  }

  if (!Object.keys(faceoffs).length) return null;
  const [topPair, count] = Object.entries(faceoffs).sort((a, b) => b[1] - a[1])[0];
  const [p1, p2] = topPair.split('|');

  // Record between these two
  const record = { [p1]: 0, [p2]: 0 };
  for (const game of [ttrRows, catanRows]) {
    const sessionMap = buildSessionMap(game);
    for (const session of Object.values(sessionMap)) {
      if (session.players.includes(p1) && session.players.includes(p2)) {
        session.winners.forEach(w => {
          if (record[w] !== undefined) record[w]++;
        });
      }
    }
  }
  for (const row of seqRows) {
    const present = (row.players_present || '').split(', ');
    const winners = (row.winners || '').split(', ');
    if (present.includes(p1) && present.includes(p2)) {
      winners.forEach(w => { if (record[w] !== undefined) record[w]++; });
    }
  }

  return { players: [p1, p2], faceoffs: count, record };
}

module.exports = router;
