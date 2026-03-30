// Consistent color assignment per player name
const PALETTE = [
  { bg: '#7622D7', text: '#fff', light: '#EDE8FD' },  // purple
  { bg: '#1D9E75', text: '#fff', light: '#E1F5EE' },  // teal
  { bg: '#EF9F27', text: '#fff', light: '#FAEEDA' },  // amber
  { bg: '#D85A30', text: '#fff', light: '#FAECE7' },  // coral
  { bg: '#460078', text: '#fff', light: '#EDE8FD' },  // dark purple
];

const cache = {};

export function getPlayerColor(player, allPlayers = []) {
  if (cache[player]) return cache[player];
  const idx = allPlayers.indexOf(player);
  const color = PALETTE[idx >= 0 ? idx % PALETTE.length : Object.keys(cache).length % PALETTE.length];
  cache[player] = color;
  return color;
}

export function getPlayerInitial(player) {
  return player ? player[0].toUpperCase() : '?';
}

// Bar chart colors keyed by player position
export const CHART_COLORS = PALETTE.map(p => p.bg);
