import { GameBadge } from './GameBadge';

export default function GameCard({ game, stats }) {
  if (!stats) return null;

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-4">
        <GameBadge game={game} />
        <h3 className="font-bold text-gray-body text-base">
          {game === 'TTR' ? 'Ticket to Ride' : game}
        </h3>
        <span className="ml-auto text-xs text-gray-muted">{stats.totalSessions ?? 0} sessions</span>
      </div>

      {game === 'TTR' && <TTRStats stats={stats} />}
      {game === 'Catan' && <CatanStats stats={stats} />}
      {game === 'Sequence' && <SequenceStats stats={stats} />}
    </div>
  );
}

function RecordRow({ label, value, holder }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-border last:border-0">
      <span className="text-xs text-gray-muted">{label}</span>
      <div className="text-right">
        <span className="text-sm font-semibold text-gray-body">{value ?? '—'}</span>
        {holder && (
          <span className="text-xs text-purple-primary ml-2">by {holder}</span>
        )}
      </div>
    </div>
  );
}

function TTRStats({ stats }) {
  return (
    <div>
      <RecordRow
        label="Highest score ever"
        value={stats.highScore?.score}
        holder={stats.highScore?.player}
      />
      <RecordRow
        label="Average score"
        value={stats.avgScore}
      />
      <RecordRow
        label="Longest route ever"
        value={stats.longestRoute ? `${stats.longestRoute.length} trains` : null}
        holder={stats.longestRoute?.holder}
      />
    </div>
  );
}

function CatanStats({ stats }) {
  return (
    <div>
      <RecordRow
        label="Highest VP in a single game"
        value={stats.highVP?.vp}
        holder={stats.highVP?.player}
      />
      <RecordRow
        label="Average VP"
        value={stats.avgVP}
      />
      <RecordRow
        label="Longest road ever"
        value={stats.longestRoad ? `${stats.longestRoad.length} roads` : null}
        holder={stats.longestRoad?.holder}
      />
      <RecordRow
        label="Largest army ever"
        value={stats.largestArmy ? `${stats.largestArmy.size} knights` : null}
        holder={stats.largestArmy?.holder}
      />
      {stats.fastest && (
        <RecordRow
          label="Fastest win"
          value={`${stats.fastest.duration_minutes} min`}
          holder={stats.fastest.winners?.[0]}
        />
      )}
    </div>
  );
}

function SequenceStats({ stats }) {
  return (
    <div>
      <RecordRow
        label="Most wins"
        value={stats.mostWins?.wins}
        holder={stats.mostWins?.player}
      />
    </div>
  );
}
