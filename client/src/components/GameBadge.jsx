const GAME_CONFIG = {
  TTR: { label: 'TTR', fullName: 'Ticket to Ride', bg: '#EDE8FD', text: '#7622D7' },
  Catan: { label: 'CTN', fullName: 'Catan', bg: '#E1F5EE', text: '#1D9E75' },
  Sequence: { label: 'SEQ', fullName: 'Sequence', bg: '#FAEEDA', text: '#EF9F27' },
};

export function GameBadge({ game, showFull = false }) {
  const cfg = GAME_CONFIG[game] ?? { label: game, fullName: game, bg: '#F5F4F0', text: '#444441' };
  return (
    <span
      className="text-sm font-semibold px-3 py-1 rounded-full"
      style={{ backgroundColor: cfg.bg, color: cfg.text }}
    >
      {showFull ? cfg.fullName : cfg.label}
    </span>
  );
}

export function getGameFullName(game) {
  return GAME_CONFIG[game]?.fullName ?? game;
}
