import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useSheetData } from '../hooks/useSheetData';
import { PageHeader } from '../components/Layout';

const GAMES = [
  { id: 'TTR', label: 'Ticket to Ride' },
  { id: 'Catan', label: 'Catan' },
  { id: 'Sequence', label: 'Sequence' },
];

export default function LogSession() {
  const { data, refresh } = useSheetData();
  const navigate = useNavigate();
  const players = data?.players ?? [];

  const [game, setGame] = useState('TTR');
  const [date, setDate] = useState(today());
  const [duration, setDuration] = useState('');
  const [selectedPlayers, setSelectedPlayers] = useState([]);
  const [scores, setScores] = useState({});        // TTR: { player: score }
  const [vps, setVps] = useState({});              // Catan: { player: vp }
  const [winners, setWinners] = useState([]);
  const [longestRouteLength, setLongestRouteLength] = useState('');
  const [longestRouteHolder, setLongestRouteHolder] = useState('');
  const [longestRoadLength, setLongestRoadLength] = useState('');
  const [longestRoadHolder, setLongestRoadHolder] = useState('');
  const [largestArmySize, setLargestArmySize] = useState('');
  const [largestArmyHolder, setLargestArmyHolder] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const togglePlayer = (player) => {
    setSelectedPlayers(prev =>
      prev.includes(player) ? prev.filter(p => p !== player) : [...prev, player]
    );
    setWinners(prev => prev.filter(p => p !== player));
  };

  const toggleWinner = (player) => {
    setWinners(prev =>
      prev.includes(player) ? prev.filter(p => p !== player) : [...prev, player]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);

    if (!date || !duration || selectedPlayers.length === 0 || winners.length === 0) {
      setSubmitError('Please fill in all required fields and select at least one winner.');
      return;
    }

    setSubmitting(true);
    try {
      const body = {
        game,
        date,
        duration_minutes: Number(duration),
        players: selectedPlayers,
        winners,
      };

      if (game === 'TTR') {
        body.scores = scores;
        body.longest_route_length = Number(longestRouteLength) || 0;
        body.longest_route_holder = longestRouteHolder;
      } else if (game === 'Catan') {
        body.victory_points = vps;
        body.longest_road_length = Number(longestRoadLength) || 0;
        body.longest_road_holder = longestRoadHolder;
        body.largest_army_size = Number(largestArmySize) || 0;
        body.largest_army_holder = largestArmyHolder;
      }

      await axios.post('/sessions', body);
      await refresh();
      navigate('/sessions');
    } catch (err) {
      console.error(err);
      setSubmitError('Failed to log session. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader title="Log session" />
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Left: session details + player selection */}
          <div className="space-y-4">
            {/* Game selector */}
            <div className="card">
              <Label>Game</Label>
              <div className="flex gap-2 mt-2">
                {GAMES.map(g => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => { setGame(g.id); setWinners([]); }}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                      game === g.id
                        ? 'bg-purple-light border-purple-primary text-purple-primary'
                        : 'border-gray-border text-gray-muted hover:bg-gray-page'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Date + Duration */}
            <div className="card grid grid-cols-2 gap-4">
              <div>
                <Label>Date *</Label>
                <input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  required
                  className="input mt-1.5 w-full"
                />
              </div>
              <div>
                <Label>Duration (minutes) *</Label>
                <input
                  type="number"
                  value={duration}
                  onChange={e => setDuration(e.target.value)}
                  placeholder="e.g. 90"
                  min="1"
                  required
                  className="input mt-1.5 w-full"
                />
              </div>
            </div>

            {/* Players present */}
            <div className="card">
              <Label>Players present *</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {players.map(player => (
                  <button
                    key={player}
                    type="button"
                    onClick={() => togglePlayer(player)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                      selectedPlayers.includes(player)
                        ? 'bg-purple-light border-purple-primary text-purple-primary'
                        : 'border-gray-border text-gray-muted hover:bg-gray-page'
                    }`}
                  >
                    {player}
                  </button>
                ))}
              </div>
            </div>

            {/* Winner selection */}
            {selectedPlayers.length > 0 && (
              <div className="card">
                <Label>Winner(s) * <span className="text-gray-hint font-normal">(select all that apply for ties)</span></Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedPlayers.map(player => (
                    <button
                      key={player}
                      type="button"
                      onClick={() => toggleWinner(player)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                        winners.includes(player)
                          ? 'bg-teal text-white border-teal'
                          : 'border-gray-border text-gray-muted hover:bg-gray-page'
                      }`}
                    >
                      {winners.includes(player) ? '✓ ' : ''}{player}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: game-specific inputs */}
          <div className="space-y-4">
            {game === 'TTR' && selectedPlayers.length > 0 && (
              <TTRInputs
                players={selectedPlayers}
                scores={scores}
                setScores={setScores}
                longestRouteLength={longestRouteLength}
                setLongestRouteLength={setLongestRouteLength}
                longestRouteHolder={longestRouteHolder}
                setLongestRouteHolder={setLongestRouteHolder}
              />
            )}
            {game === 'Catan' && selectedPlayers.length > 0 && (
              <CatanInputs
                players={selectedPlayers}
                vps={vps}
                setVps={setVps}
                longestRoadLength={longestRoadLength}
                setLongestRoadLength={setLongestRoadLength}
                longestRoadHolder={longestRoadHolder}
                setLongestRoadHolder={setLongestRoadHolder}
                largestArmySize={largestArmySize}
                setLargestArmySize={setLargestArmySize}
                largestArmyHolder={largestArmyHolder}
                setLargestArmyHolder={setLargestArmyHolder}
              />
            )}
            {game === 'Sequence' && selectedPlayers.length === 0 && (
              <div className="card text-sm text-gray-muted">
                Select players on the left to continue.
              </div>
            )}
            {game === 'Sequence' && selectedPlayers.length > 0 && (
              <div className="card">
                <p className="text-sm text-gray-muted">Sequence is win/loss only — no individual scoring. Select winner(s) on the left.</p>
              </div>
            )}

            {submitError && (
              <div className="bg-coral-light border border-coral text-coral text-sm rounded-lg px-4 py-3">
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-purple-primary text-white font-semibold rounded-lg hover:bg-purple-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Saving...' : 'Save session'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function TTRInputs({ players, scores, setScores, longestRouteLength, setLongestRouteLength, longestRouteHolder, setLongestRouteHolder }) {
  return (
    <>
      <div className="card">
        <Label>Player scores</Label>
        <div className="space-y-3 mt-2">
          {players.map(player => (
            <div key={player} className="flex items-center gap-3">
              <span className="text-sm font-medium text-gray-body w-24 shrink-0">{player}</span>
              <input
                type="number"
                value={scores[player] ?? ''}
                onChange={e => setScores(prev => ({ ...prev, [player]: e.target.value }))}
                placeholder="Score"
                min="0"
                className="input flex-1"
              />
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <Label>Longest route</Label>
        <div className="grid grid-cols-2 gap-3 mt-2">
          <div>
            <span className="text-xs text-gray-muted">Length (trains)</span>
            <input
              type="number"
              value={longestRouteLength}
              onChange={e => setLongestRouteLength(e.target.value)}
              placeholder="e.g. 6"
              min="0"
              className="input mt-1 w-full"
            />
          </div>
          <div>
            <span className="text-xs text-gray-muted">Holder</span>
            <select
              value={longestRouteHolder}
              onChange={e => setLongestRouteHolder(e.target.value)}
              className="input mt-1 w-full"
            >
              <option value="">Select player</option>
              {players.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>
      </div>
    </>
  );
}

function CatanInputs({
  players, vps, setVps,
  longestRoadLength, setLongestRoadLength, longestRoadHolder, setLongestRoadHolder,
  largestArmySize, setLargestArmySize, largestArmyHolder, setLargestArmyHolder,
}) {
  return (
    <>
      <div className="card">
        <Label>Victory points</Label>
        <div className="space-y-3 mt-2">
          {players.map(player => (
            <div key={player} className="flex items-center gap-3">
              <span className="text-sm font-medium text-gray-body w-24 shrink-0">{player}</span>
              <input
                type="number"
                value={vps[player] ?? ''}
                onChange={e => setVps(prev => ({ ...prev, [player]: e.target.value }))}
                placeholder="VP"
                min="0"
                className="input flex-1"
              />
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <Label>Longest road</Label>
        <div className="grid grid-cols-2 gap-3 mt-2">
          <div>
            <span className="text-xs text-gray-muted">Length</span>
            <input type="number" value={longestRoadLength} onChange={e => setLongestRoadLength(e.target.value)} placeholder="e.g. 8" min="0" className="input mt-1 w-full" />
          </div>
          <div>
            <span className="text-xs text-gray-muted">Holder</span>
            <select value={longestRoadHolder} onChange={e => setLongestRoadHolder(e.target.value)} className="input mt-1 w-full">
              <option value="">Select player</option>
              {players.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>
      </div>
      <div className="card">
        <Label>Largest army</Label>
        <div className="grid grid-cols-2 gap-3 mt-2">
          <div>
            <span className="text-xs text-gray-muted">Size</span>
            <input type="number" value={largestArmySize} onChange={e => setLargestArmySize(e.target.value)} placeholder="e.g. 6" min="0" className="input mt-1 w-full" />
          </div>
          <div>
            <span className="text-xs text-gray-muted">Holder</span>
            <select value={largestArmyHolder} onChange={e => setLargestArmyHolder(e.target.value)} className="input mt-1 w-full">
              <option value="">Select player</option>
              {players.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>
      </div>
    </>
  );
}

function Label({ children }) {
  return <p className="text-xs font-semibold text-gray-muted uppercase tracking-wide">{children}</p>;
}

function today() {
  return new Date().toISOString().split('T')[0];
}
