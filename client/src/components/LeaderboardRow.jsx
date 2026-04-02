import PlayerAvatar from './PlayerAvatar';
import { getPlayerColor } from '../utils/playerColors';
import { useTheme } from '../context/ThemeContext';

const RANK_MEDALS = ['🥇', '🥈', '🥉'];

export default function LeaderboardRow({ rank, player, wins, games, winRate, allPlayers = [] }) {
  const color = getPlayerColor(player, allPlayers);
  const medal = RANK_MEDALS[rank - 1];
  const { isDark } = useTheme();

  return (
    <div className="flex items-center gap-2 md:gap-3 py-3">
      <span className="w-6 text-center shrink-0 text-lg md:text-xl">
        {medal ?? <span className="text-sm font-bold text-gray-hint">{rank}</span>}
      </span>
      <PlayerAvatar player={player} allPlayers={allPlayers} size="sm" />
      <span className="text-sm md:text-base font-semibold text-gray-body w-20 md:w-28 shrink-0 truncate">{player}</span>
      <div className="flex-1 rounded-full h-2.5 overflow-hidden" style={{ background: isDark ? 'rgba(255,255,255,0.1)' : '#F3F4F6' }}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${winRate}%`, backgroundColor: color.bg }}
        />
      </div>
      <span className="text-sm md:text-base font-bold text-gray-body w-12 text-right shrink-0">{winRate}%</span>
      <span className="hidden md:block text-sm text-gray-muted w-20 text-right shrink-0">{wins}W / {games}G</span>
    </div>
  );
}
