import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useSheetData } from '../hooks/useSheetData';
import { useTheme } from '../context/ThemeContext';
import { PageHeader } from '../components/Layout';
import MetricCard from '../components/MetricCard';
import LeaderboardRow from '../components/LeaderboardRow';
import { GameBadge } from '../components/GameBadge';
import PlayerAvatar from '../components/PlayerAvatar';

export default function Dashboard() {
  const { data, loading, error } = useSheetData();

  if (loading) return <LoadingState />;
  if (error) return <ErrorState error={error} />;

  const { overview, players, playerStats, deepStats, gameStats } = data;

  return (
    <div className="space-y-4 md:space-y-6">
      <PageHeader
        title="Dashboard"
        action={
          <Link
            to="/log"
            className="px-3 py-1.5 md:px-4 md:py-2 bg-purple-primary text-white text-sm font-medium rounded-lg hover:bg-purple-dark transition-colors"
          >
            + Log session
          </Link>
        }
      />

      {/* Metric cards — 2 cols on mobile, 4 on desktop */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <MetricCard label="Total sessions" value={overview.totalSessions} hint="all time" accent="purple" />
        <MetricCard label="Active players" value={overview.totalPlayers} accent="teal" />
        <MetricCard
          label="Top player"
          value={overview.leaderboard[0]?.player ?? '—'}
          hint={overview.leaderboard[0] ? `${overview.leaderboard[0].winRate}% win rate` : null}
          accent="amber"
        />
        <MetricCard label="Games tracked" value={3} hint="TTR · Catan · Sequence" accent="coral" />
      </div>

      {/* Recent sessions + Leaderboard — stacked on mobile */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 md:gap-5">
        <div className="md:col-span-3 card">
          <SectionHeading emoji="🎮" title="Recent sessions" />
          {overview.recentSessions.length === 0 ? (
            <EmptyState message="No sessions logged yet." />
          ) : (
            <div className="divide-y divide-gray-border">
              {overview.recentSessions.map(session => (
                <RecentSessionRow key={session.session_id} session={session} allPlayers={players} />
              ))}
            </div>
          )}
          <Link to="/sessions" className="block mt-4 text-base text-purple-primary font-semibold hover:underline">
            View all sessions →
          </Link>
        </div>
        <div className="md:col-span-2 card">
          <SectionHeading emoji="🏆" title="Overall leaderboard" />
          {overview.leaderboard.length === 0 ? (
            <EmptyState message="No data yet." />
          ) : (
            <div className="divide-y divide-gray-border">
              {overview.leaderboard.map((entry, i) => (
                <LeaderboardRow key={entry.player} rank={i + 1} {...entry} allPlayers={players} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* All-time records */}
      <div className="card">
        <SectionHeading emoji="🥇" title="All-time records" />
        <RecordsTable gameStats={gameStats} />
      </div>

      {/* Nemesis cards + Top rivalry — stacked on mobile */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
        <div className="card">
          <SectionHeading emoji="😈" title="Nemesis cards" />
          <div className="space-y-1">
            {playerStats.map(stat => (
              <div key={stat.player} className="flex items-center justify-between py-3 border-b border-gray-border last:border-0">
                <span className="text-base font-semibold text-gray-body">{stat.player}</span>
                {stat.nemesis ? (
                  <span className="text-sm md:text-base text-gray-muted">
                    loses most to <span className="text-coral font-bold">{stat.nemesis}</span>
                  </span>
                ) : (
                  <span className="text-sm md:text-base text-gray-hint italic">No nemesis yet</span>
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <SectionHeading emoji="⚔️" title="Top rivalry" />
          {deepStats.rivalry ? (
            <RivalryCard rivalry={deepStats.rivalry} />
          ) : (
            <EmptyState message="No rivalry data yet." />
          )}
        </div>
      </div>

      {/* Average session duration */}
      <div className="card">
        <SectionHeading emoji="⏱️" title="Average session duration (minutes)" />
        <DurationChart avgDuration={deepStats.avgDuration} />
      </div>
    </div>
  );
}

function SectionHeading({ emoji, title }) {
  return (
    <div className="flex items-center gap-2 mb-4 md:mb-5">
      <span className="text-xl md:text-2xl">{emoji}</span>
      <h2 className="text-base md:text-lg font-bold text-gray-body">{title}</h2>
    </div>
  );
}

function RecentSessionRow({ session, allPlayers }) {
  return (
    <div className="flex items-center gap-3 py-3">
      <GameBadge game={session.game} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1 flex-wrap">
          {session.players.map(p => (
            <PlayerAvatar key={p} player={p} allPlayers={allPlayers} size="sm" />
          ))}
        </div>
      </div>
      <div className="text-right shrink-0">
        <p className="text-sm md:text-base font-semibold text-gray-body">
          {session.winners.length > 0 ? `${session.winners.join(', ')} won` : '—'}
        </p>
        <p className="text-xs md:text-sm text-gray-muted mt-0.5">{formatDate(session.date)} · {session.duration_minutes}min</p>
      </div>
    </div>
  );
}

function RecordsTable({ gameStats }) {
  const rows = [
    { label: 'TTR highest score',  emoji: '🚂', value: gameStats.TTR?.highScore?.score, holder: gameStats.TTR?.highScore?.player, accent: 'purple' },
    { label: 'TTR longest route',  emoji: '🛤️', value: gameStats.TTR?.longestRoute ? `${gameStats.TTR.longestRoute.length} trains` : null, holder: gameStats.TTR?.longestRoute?.holder, accent: 'purple' },
    { label: 'Catan highest VP',   emoji: '⚙️', value: gameStats.Catan?.highVP?.vp, holder: gameStats.Catan?.highVP?.player, accent: 'teal' },
    { label: 'Catan longest road', emoji: '🛣️', value: gameStats.Catan?.longestRoad?.length ?? null, holder: gameStats.Catan?.longestRoad?.holder, accent: 'teal' },
    { label: 'Catan largest army', emoji: '⚔️', value: gameStats.Catan?.largestArmy?.size ?? null, holder: gameStats.Catan?.largestArmy?.holder, accent: 'teal' },
    { label: 'Sequence most wins', emoji: '🃏', value: gameStats.Sequence?.mostWins?.wins ?? null, holder: gameStats.Sequence?.mostWins?.player, accent: 'amber' },
  ];

  const accentMap = {
    purple: { pill: '#EDE8FD', text: '#7622D7' },
    teal:   { pill: '#E1F5EE', text: '#1D9E75' },
    amber:  { pill: '#FAEEDA', text: '#C47D00' },
  };

  return (
    /* Single col on mobile, 2 cols on desktop */
    <div className="grid grid-cols-1 md:grid-cols-2 md:gap-x-8">
      {rows.map(row => {
        const ac = accentMap[row.accent];
        return (
          <div key={row.label} className="flex items-center justify-between py-3.5 border-b border-gray-border">
            <div className="flex items-center gap-2">
              <span className="text-lg">{row.emoji}</span>
              <span className="text-sm md:text-base font-medium text-gray-body">{row.label}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {row.value != null ? (
                <>
                  <span className="text-sm md:text-base font-bold px-2.5 py-1 rounded-full" style={{ backgroundColor: ac.pill, color: ac.text }}>
                    {row.value}
                  </span>
                  {row.holder && (
                    <span className="text-xs md:text-sm font-semibold" style={{ color: ac.text }}>
                      by {row.holder}
                    </span>
                  )}
                </>
              ) : (
                <span className="text-base text-gray-hint">—</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function RivalryCard({ rivalry }) {
  const [p1, p2] = rivalry.players;
  return (
    <div className="space-y-3">
      <p className="font-bold text-lg md:text-xl text-gray-body">{p1} vs {p2}</p>
      <p className="text-sm md:text-base text-gray-muted">{rivalry.faceoffs} games together</p>
      <div className="flex gap-6">
        <span className="text-sm md:text-base font-medium text-gray-body">
          {p1}: <span className="text-purple-primary font-bold text-base md:text-lg">{rivalry.record[p1]} wins</span>
        </span>
        <span className="text-sm md:text-base font-medium text-gray-body">
          {p2}: <span className="text-purple-primary font-bold text-base md:text-lg">{rivalry.record[p2]} wins</span>
        </span>
      </div>
    </div>
  );
}

function DurationChart({ avgDuration }) {
  const { isDark } = useTheme();
  const data = Object.entries(avgDuration).map(([game, minutes]) => ({ game, minutes }));
  const gridStroke  = isDark ? 'rgba(255,255,255,0.1)' : '#D3D1C7';
  const tickFill    = isDark ? '#9D8EC7' : '#888780';
  const barFill     = isDark ? '#A855F7' : '#7622D7';
  const tooltipStyle = isDark
    ? { background: '#1A0D3A', border: '1px solid rgba(255,255,255,0.1)', color: '#EDE8FF', borderRadius: 8 }
    : { borderRadius: 8 };
  return (
    <ResponsiveContainer width="100%" height={160}>
      <BarChart data={data} barCategoryGap="40%">
        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
        <XAxis dataKey="game" tick={{ fontSize: 13, fill: tickFill, fontFamily: 'Poppins' }} />
        <YAxis tick={{ fontSize: 13, fill: tickFill, fontFamily: 'Poppins' }} unit="m" />
        <Tooltip formatter={(v) => `${v} min`} contentStyle={tooltipStyle} />
        <Bar dataKey="minutes" fill={barFill} radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

function LoadingState() {
  return (
    <div className="flex items-center justify-center h-64 text-gray-muted">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-purple-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-base">Loading board night data...</p>
      </div>
    </div>
  );
}

function ErrorState({ error }) {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center text-coral">
        <p className="font-medium text-base">{error}</p>
        <p className="text-base text-gray-muted mt-1">Check your .env credentials and Google Sheet setup.</p>
      </div>
    </div>
  );
}

function EmptyState({ message }) {
  return <p className="text-base text-gray-hint py-4 text-center">{message}</p>;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
