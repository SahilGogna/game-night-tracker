require('dotenv').config({ path: '../.env' });
const express = require('express');
const cors = require('cors');
const { initializeSheets } = require('./lib/sheets');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/players', require('./routes/players'));
app.use('/sessions', require('./routes/sessions'));
app.use('/stats', require('./routes/stats'));

app.get('/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, async () => {
  console.log(`Board Nights server running on port ${PORT}`);
  await initializeSheets();
});
