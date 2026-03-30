const express = require('express');
const router = express.Router();
const { readSheetAsObjects, appendRows } = require('../lib/sheets');

// GET /players
router.get('/', async (req, res) => {
  try {
    const rows = await readSheetAsObjects('Players');
    const players = rows.map(r => r.Name).filter(Boolean);
    res.json({ players });
  } catch (err) {
    console.error('Error reading players:', err.message);
    res.status(500).json({ error: 'Could not read players from sheet.' });
  }
});

// POST /players — add a new player
router.post('/', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Name is required.' });
    }
    const trimmed = name.trim();

    // Check for duplicates
    const rows = await readSheetAsObjects('Players');
    const existing = rows.map(r => r.Name.toLowerCase());
    if (existing.includes(trimmed.toLowerCase())) {
      return res.status(400).json({ error: `Player "${trimmed}" already exists.` });
    }

    await appendRows('Players', [[trimmed]]);
    res.json({ success: true, name: trimmed });
  } catch (err) {
    console.error('Error adding player:', err.message);
    res.status(500).json({ error: 'Could not add player.' });
  }
});

module.exports = router;
