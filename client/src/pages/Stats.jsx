import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar,
} from 'recharts';
import { useSheetData } from '../hooks/useSheetData';
import { useTheme } from '../context/ThemeContext';
import { PageHeader } from '../components/Layout';
import MetricCard from '../components/MetricCard';
import { CHART_COLORS } from '../utils/playerColors';

export default function Stats() {
  const { data, loading, error } = useSheetData();

  if (loading) return <Loading />;
  if (error) return <ErrorMsg error={error} />;

  const { players, playerStats, deepStats, gameStats } = data;

  return (
    <div className="space-y-6">
      <PageHeader title="Stats" />

      {/* Overview metrics */}
      <div className="grid grid-cols-4 gap-3">
        <MetricCard label="Most played game" value={deepStats.mostPlayedGame} />
        <MetricCard
          label="Longest session ever"
          value={deepStats.longestSession ? `${deepStats.longestSession.duration_minutes}m` : '—'}
          hint={deepStats.longestSession?.game}
        />
        <MetricCard
          label="TTR record win"
          value={deepStats.mostDominantTTR ? `${deepStats.mostDominantTTR.score} pts` : '—'}
          hint={deepStats.mostDominantTTR?.player}
        />
        <MetricCard
          label="Catan record VP"
          value={deepStats.mostDominantCatan ? `${deepStats.mostDominantCatan.vp} VP` : '—'}
          hint={deepStats.mostDominantCatan?.player}
        />
      </div>

      {/* Win rates per player per game */}
      <Section title="Win rate by game">
        <WinRateByGame players={players} perPlayerGame={deepStats.perPlayerGame} />
      </Section>

      {/* TTR Score trend */}
      <Section title="Ticket to Ride — score trend">
        {hasData(deepStats.ttrTrend) ? (
          <TrendChart players={players} trendData={deepStats.ttrTrend} valueKey="score" label="Score" />
        ) : (
          <Empty />
        )}
      </Section>

      {/* Catan VP trend */}
      <Section title="Catan — victory points trend">
        {hasData(deepStats.catanTrend) ? (
          <TrendChart players={players} trendData={deepStats.catanTrend} valueKey="vp" label="VP" />
        ) : (
          <Empty />
        )}
      </Section>

      {/* Avg session duration */}
      <Section title="Average session duration (minutes)">
        <DurationChart avgDuration={deepStats.avgDuration} />
      </Section>

      {/* Nemesis + Rivalry */}
      <div className="grid grid-cols-2 gap-4">
        <Section title="Nemesis cards">
          <div className="space-y-3">
            {playerStats.map(stat => (
              <div key={stat.player} className="flex items-center justify-between py-2 border-b border-gray-border last:border-0">
                <span className="text-sm font-medium text-gray-body">{stat.player}</span>
                {stat.nemesis ? (
                  <span className="text-sm text-gray-muted">
                    loses most to <span className="text-coral font-medium">{stat.nemesis}</span>
                  </span>
                ) : (
                  <span className="text-xs text-gray-hint">No nemesis yet</span>
                )}
              </div>
            ))}
          </div>
        </Section>

        <Section title="Top rivalry">
          {deepStats.rivalry ? (
            <RivalryCard rivalry={deepStats.rivalry} />
          ) : (
            <Empty />
          )}
        </Section>
      </div>

      {/* All-time records table */}
      <Section title="All-time records">
        <RecordsTable gameStats={gameStats} />
      </Section>
    </div>
  );
}

function WinRateByGame({ players, perPlayerGame }) {
  const { isDark } = useTheme();
  const games = ['TTR', 'Catan', 'Sequence'];
  const barData = games.map(game => {
    const entry = { game };
    players.forEach(p => {
      entry[p] = perPlayerGame[p]?.[game]?.winRate ?? 0;
    });
    return entry;
  });
  const gridStroke   = isDark ? 'rgba(255,255,255,0.1)' : '#D3D1C7';
  const tickFill     = isDark ? '#9D8EC7' : '#888780';
  const tooltipStyle = isDark ? { background: '#1A0D3A', border: '1px solid rgba(255,255,255,0.1)', color: '#EDE8FF', borderRadius: 8 } : { borderRadius: 8 };
  const legendStyle  = isDark ? { fontSize: 12, color: '#9D8EC7' } : { fontSize: 12 };

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={barData} barCategoryGap="30%">
        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
        <XAxis dataKey="game" tick={{ fontSize: 12, fill: tickFill }} />
        <YAxis tick={{ fontSize: 12, fill: tickFill }} unit="%" domain={[0, 100]} />
        <Tooltip formatter={(v) => `${v}%`} contentStyle={tooltipStyle} />
        <Legend wrapperStyle={legendStyle} />
        {players.map((player, i) => (
          <Bar key={player} dataKey={player} fill={CHART_COLORS[i % CHART_COLORS.length]} radius={[4, 4, 0, 0]} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

function TrendChart({ players, trendData, valueKey, label }) {
  const { isDark } = useTheme();
  const dateSet = new Set();
  players.forEach(p => trendData[p]?.forEach(d => dateSet.add(d.date)));
  const dates = Array.from(dateSet).sort();

  const chartData = dates.map(date => {
    const point = { date: formatDate(date) };
    players.forEach(p => {
      const match = trendData[p]?.find(d => d.date === date);
      if (match) point[p] = match[valueKey];
    });
    return point;
  });

  const gridStroke   = isDark ? 'rgba(255,255,255,0.1)' : '#D3D1C7';
  const tickFill     = isDark ? '#9D8EC7' : '#888780';
  const tooltipStyle = isDark ? { background: '#1A0D3A', border: '1px solid rgba(255,255,255,0.1)', color: '#EDE8FF', borderRadius: 8 } : { borderRadius: 8 };
  const legendStyle  = isDark ? { fontSize: 12, color: '#9D8EC7' } : { fontSize: 12 };

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
        <XAxis dataKey="date" tick={{ fontSize: 11, fill: tickFill }} />
        <YAxis tick={{ fontSize: 11, fill: tickFill }} />
        <Tooltip contentStyle={tooltipStyle} />
        <Legend wrapperStyle={legendStyle} />
        {players.map((player, i) => (
          <Line
            key={player}
            type="monotone"
            dataKey={player}
            stroke={CHART_COLORS[i % CHART_COLORS.length]}
            strokeWidth={2}
            dot={{ r: 3 }}
            connectNulls
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

function DurationChart({ avgDuration }) {
  const { isDark } = useTheme();
  const data = Object.entries(avgDuration).map(([game, minutes]) => ({ game, minutes }));
  const gridStroke   = isDark ? 'rgba(255,255,255,0.1)' : '#D3D1C7';
  const tickFill     = isDark ? '#9D8EC7' : '#888780';
  const barFill      = isDark ? '#A855F7' : '#7622D7';
  const tooltipStyle = isDark ? { background: '#1A0D3A', border: '1px solid rgba(255,255,255,0.1)', color: '#EDE8FF', borderRadius: 8 } : { borderRadius: 8 };
  return (
    <ResponsiveContainer width="100%" height={160}>
      <BarChart data={data} barCategoryGap="40%">
        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
        <XAxis dataKey="game" tick={{ fontSize: 12, fill: tickFill }} />
        <YAxis tick={{ fontSize: 12, fill: tickFill }} unit="m" />
        <Tooltip formatter={(v) => `${v} min`} contentStyle={tooltipStyle} />
        <Bar dataKey="minutes" fill={barFill} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

function RivalryCard({ rivalry }) {
  const [p1, p2] = rivalry.players;
  return (
    <div className="text-sm space-y-2">
      <p className="font-semibold text-gray-body text-base">{p1} vs {p2}</p>
      <p className="text-gray-muted">{rivalry.faceoffs} games together</p>
      <div className="flex gap-4 mt-2">
        <span className="font-medium text-gray-body">{p1}: <span className="text-purple-primary">{rivalry.record[p1]} wins</span></span>
        <span className="font-medium text-gray-body">{p2}: <span className="text-purple-primary">{rivalry.record[p2]} wins</span></span>
      </div>
    </div>
  );
}

function RecordsTable({ gameStats }) {
  const rows = [
    { label: 'TTR highest score', value: gameStats.TTR?.highScore?.score, holder: gameStats.TTR?.highScore?.player },
    { label: 'TTR longest route', value: gameStats.TTR?.longestRoute ? `${gameStats.TTR.longestRoute.length} seg` : null, holder: gameStats.TTR?.longestRoute?.holder },
    { label: 'Catan highest VP', value: gameStats.Catan?.highVP?.vp, holder: gameStats.Catan?.highVP?.player },
    { label: 'Catan longest road', value: gameStats.Catan?.longestRoad ? `${gameStats.Catan.longestRoad.length}` : null, holder: gameStats.Catan?.longestRoad?.holder },
    { label: 'Catan largest army', value: gameStats.Catan?.largestArmy?.size, holder: gameStats.Catan?.largestArmy?.holder },
    { label: 'Sequence most wins', value: gameStats.Sequence?.mostWins?.wins, holder: gameStats.Sequence?.mostWins?.player },
  ];

  return (
    <div className="divide-y divide-gray-border">
      {rows.map(row => (
        <div key={row.label} className="flex items-center justify-between py-2.5">
          <span className="text-sm text-gray-muted">{row.label}</span>
          <div className="text-right">
            <span className="text-sm font-semibold text-gray-body">{row.value ?? '—'}</span>
            {row.holder && <span className="text-xs text-purple-primary ml-2">by {row.holder}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="card">
      <h2 className="font-semibold text-sm text-gray-body mb-4">{title}</h2>
      {children}
    </div>
  );
}

function hasData(trendMap) {
  return Object.values(trendMap ?? {}).some(arr => arr.length > 0);
}
function Empty() {
  return <p className="text-gray-hint text-sm py-4">No data yet.</p>;
}
function Loading() {
  return <div className="flex justify-center items-center h-64 text-gray-muted text-sm">Loading...</div>;
}
function ErrorMsg({ error }) {
  return <div className="text-coral text-sm p-4">{error}</div>;
}
function formatDate(d) {
  if (!d) return '';
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
