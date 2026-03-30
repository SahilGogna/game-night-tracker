import PlayerAvatar from './PlayerAvatar';

export default function PlayerCard({ stat, allPlayers = [] }) {
  const { player, totalWins, totalGames, winRate, bestGame, nemesis } = stat;

  return (
    <div className="card">
      <div className="flex items-center gap-4 mb-5">
        <PlayerAvatar player={player} allPlayers={allPlayers} size="lg" />
        <div>
          <p className="font-bold text-lg text-gray-body">{player}</p>
          <p className="text-sm text-gray-muted">{totalGames} games played</p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <StatMini label="Win rate" value={`${winRate}%`} />
        <StatMini label="Total wins" value={totalWins} />
        <StatMini label="Best game" value={bestGame ?? '—'} />
      </div>
      <div className="mt-4 pt-4 border-t border-gray-border flex gap-4 text-sm">
        {nemesis && (
          <span className="text-gray-muted">
            Nemesis: <span className="font-medium text-coral">{nemesis}</span>
          </span>
        )}
        {!nemesis && (
          <span className="text-gray-hint">No nemesis yet</span>
        )}
      </div>
    </div>
  );
}

function StatMini({ label, value }) {
  return (
    <div className="bg-page-bg rounded-lg p-4 text-center">
      <p className="text-xs text-gray-muted uppercase tracking-wide mb-1">{label}</p>
      <p className="text-base font-bold text-gray-body">{value}</p>
    </div>
  );
}
