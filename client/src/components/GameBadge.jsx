import { useTheme } from '../context/ThemeContext';

const LIGHT_GAME_CONFIG = {
  TTR:      { label: 'TTR', fullName: 'Ticket to Ride', bg: '#EDE8FD', text: '#7622D7' },
  Catan:    { label: 'CTN', fullName: 'Catan',           bg: '#E1F5EE', text: '#1D9E75' },
  Sequence: { label: 'SEQ', fullName: 'Sequence',        bg: '#FAEEDA', text: '#EF9F27' },
};

const DARK_GAME_CONFIG = {
  TTR:      { label: 'TTR', fullName: 'Ticket to Ride', bg: 'rgba(168,85,247,0.2)',  text: '#C084FC', border: 'rgba(168,85,247,0.45)' },
  Catan:    { label: 'CTN', fullName: 'Catan',           bg: 'rgba(52,211,153,0.2)',  text: '#34D399', border: 'rgba(52,211,153,0.45)' },
  Sequence: { label: 'SEQ', fullName: 'Sequence',        bg: 'rgba(252,211,77,0.2)',  text: '#FCD34D', border: 'rgba(252,211,77,0.45)' },
};

export function GameBadge({ game, showFull = false }) {
  const { isDark } = useTheme();

  if (isDark) {
    const cfg = DARK_GAME_CONFIG[game] ?? { label: game, fullName: game, bg: 'rgba(255,255,255,0.1)', text: '#EDE8FF', border: 'rgba(255,255,255,0.2)' };
    return (
      <span
        className="text-sm font-semibold px-3 py-1 rounded-full"
        style={{ backgroundColor: cfg.bg, color: cfg.text, border: `1px solid ${cfg.border}` }}
      >
        {showFull ? cfg.fullName : cfg.label}
      </span>
    );
  }

  const cfg = LIGHT_GAME_CONFIG[game] ?? { label: game, fullName: game, bg: '#F5F4F0', text: '#444441' };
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
  return LIGHT_GAME_CONFIG[game]?.fullName ?? game;
}
