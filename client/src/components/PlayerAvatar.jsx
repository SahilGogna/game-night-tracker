import { getPlayerColor, getPlayerInitial } from '../utils/playerColors';

export default function PlayerAvatar({ player, allPlayers = [], size = 'md' }) {
  const color = getPlayerColor(player, allPlayers);
  const sizes = { sm: 'w-9 h-9 text-sm', md: 'w-12 h-12 text-base', lg: 'w-16 h-16 text-xl' };
  return (
    <div
      className={`${sizes[size]} rounded-full flex items-center justify-center font-bold shrink-0`}
      style={{ backgroundColor: color.bg, color: color.text }}
    >
      {getPlayerInitial(player)}
    </div>
  );
}
