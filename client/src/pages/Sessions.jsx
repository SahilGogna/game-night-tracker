import { useState } from 'react';
import { useSheetData } from '../hooks/useSheetData';
import { PageHeader } from '../components/Layout';
import { GameBadge } from '../components/GameBadge';
import PlayerAvatar from '../components/PlayerAvatar';

const GAMES = ['All', 'TTR', 'Catan', 'Sequence'];

export default function Sessions() {
  const { data, loading, error } = useSheetData();
  const [filter, setFilter] = useState('All');
  const [expanded, setExpanded] = useState(null);

  if (loading) return <Loading />;
  if (error) return <ErrorMsg error={error} />;

  const { sessions, players } = data;
  const filtered = filter === 'All' ? sessions : sessions.filter(s => s.game === filter);

  return (
    <div>
      <PageHeader title="Sessions" />

      {/* Filters */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {GAMES.map(g => (
          <button
            key={g}
            onClick={() => setFilter(g)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
              filter === g
                ? 'bg-purple-light border-purple-primary text-purple-primary'
                : 'border-gray-border text-gray-muted hover:bg-page-bg'
            }`}
          >
            {g}
          </button>
        ))}
        <span className="ml-auto text-xs text-gray-muted self-center">{filtered.length} sessions</span>
      </div>

      {/* Desktop: Table */}
      <div className="card p-0 overflow-hidden hidden md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-border">
              <Th>Date</Th>
              <Th>Game</Th>
              <Th>Players</Th>
              <Th>Winner(s)</Th>
              <Th>Key stat</Th>
              <Th>Duration</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-gray-hint">No sessions yet.</td>
              </tr>
            ) : (
              filtered.map(session => (
                <>
                  <tr
                    key={session.session_id}
                    className="border-b border-gray-border hover:bg-page-bg cursor-pointer transition-colors"
                    onClick={() => setExpanded(expanded === session.session_id ? null : session.session_id)}
                  >
                    <Td>{formatDate(session.date)}</Td>
                    <Td><GameBadge game={session.game} /></Td>
                    <Td>
                      <div className="flex gap-1">
                        {session.players.map(p => (
                          <PlayerAvatar key={p} player={p} allPlayers={players} size="sm" />
                        ))}
                      </div>
                    </Td>
                    <Td><span className="text-teal font-medium">{session.winners.join(', ') || '—'}</span></Td>
                    <Td>{getKeyStat(session)}</Td>
                    <Td>{session.duration_minutes}m</Td>
                    <Td><span className="text-gray-hint">{expanded === session.session_id ? '▲' : '▼'}</span></Td>
                  </tr>
                  {expanded === session.session_id && (
                    <tr key={`${session.session_id}-expanded`} className="bg-purple-light/30">
                      <td colSpan={7} className="px-5 py-3">
                        <SessionDetail session={session} allPlayers={players} />
                      </td>
                    </tr>
                  )}
                </>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile: Card list */}
      <div className="md:hidden space-y-3">
        {filtered.length === 0 ? (
          <p className="text-center py-8 text-gray-hint">No sessions yet.</p>
        ) : (
          filtered.map(session => (
            <div
              key={session.session_id}
              className="card cursor-pointer active:bg-page-bg transition-colors"
              onClick={() => setExpanded(expanded === session.session_id ? null : session.session_id)}
            >
              <div className="flex items-center justify-between mb-2">
                <GameBadge game={session.game} />
                <span className="text-xs text-gray-muted">{formatDate(session.date)} · {session.duration_minutes}m</span>
              </div>
              <div className="flex items-center gap-1.5 mb-2">
                {session.players.map(p => (
                  <PlayerAvatar key={p} player={p} allPlayers={players} size="sm" />
                ))}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-teal">{session.winners.join(', ') || '—'} won</span>
                <span className="text-xs text-gray-muted">{getKeyStat(session)}</span>
              </div>
              {expanded === session.session_id && (
                <div className="mt-3 pt-3 border-t border-gray-border">
                  <SessionDetail session={session} allPlayers={players} />
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function SessionDetail({ session, allPlayers }) {
  if (session.game === 'Sequence') {
    return (
      <div className="text-sm text-gray-body">
        <span className="font-medium">Players: </span>{session.players.join(', ')} &nbsp;·&nbsp;
        <span className="font-medium">Winners: </span>{session.winners.join(', ')}
      </div>
    );
  }

  return (
    <div className="flex gap-4 flex-wrap">
      {session.rows?.map(row => (
        <div key={row.player} className="flex items-center gap-2">
          <PlayerAvatar player={row.player} allPlayers={allPlayers} size="sm" />
          <div>
            <p className="text-xs font-medium text-gray-body">
              {row.player} {row.winner === 'TRUE' && <span className="text-teal ml-1">✓ Winner</span>}
            </p>
            {session.game === 'TTR' && <p className="text-xs text-gray-muted">{row.score} pts</p>}
            {session.game === 'Catan' && <p className="text-xs text-gray-muted">{row.victory_points} VP</p>}
          </div>
        </div>
      ))}
      {session.game === 'TTR' && session.rows?.[0] && (
        <div className="text-xs text-gray-muted self-center">
          Longest route: {session.rows[0].longest_route_length} trains by {session.rows[0].longest_route_holder}
        </div>
      )}
      {session.game === 'Catan' && session.rows?.[0] && (
        <div className="text-xs text-gray-muted self-center">
          Longest road: {session.rows[0].longest_road_length} · Largest army: {session.rows[0].largest_army_size}
        </div>
      )}
    </div>
  );
}

function getKeyStat(session) {
  if (session.game === 'TTR') {
    const high = session.rows?.reduce((max, r) => Number(r.score) > Number(max.score) ? r : max, session.rows[0]);
    return high ? `${high.score} pts (${high.player})` : '—';
  }
  if (session.game === 'Catan') {
    const high = session.rows?.reduce((max, r) => Number(r.victory_points) > Number(max.victory_points) ? r : max, session.rows[0]);
    return high ? `${high.victory_points} VP (${high.player})` : '—';
  }
  return `${session.players.length} players`;
}

function Th({ children }) {
  return <th className="text-left px-5 py-4 text-xs font-semibold text-gray-muted uppercase tracking-wide">{children}</th>;
}
function Td({ children }) {
  return <td className="px-5 py-4 text-sm text-gray-body">{children}</td>;
}

function formatDate(d) {
  if (!d) return '';
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function Loading() {
  return <div className="flex justify-center items-center h-64 text-gray-muted text-sm">Loading...</div>;
}
function ErrorMsg({ error }) {
  return <div className="text-coral text-sm p-4">{error}</div>;
}
