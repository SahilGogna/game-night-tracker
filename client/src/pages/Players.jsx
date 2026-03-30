import { useState } from 'react';
import axios from 'axios';
import { useSheetData } from '../hooks/useSheetData';
import { PageHeader } from '../components/Layout';
import PlayerCard from '../components/PlayerCard';

export default function Players() {
  const { data, loading, error, refresh } = useSheetData();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);

  const handleAdd = async (e) => {
    e.preventDefault();
    setFormError(null);
    if (!name.trim()) return;
    setSaving(true);
    try {
      await axios.post('/players', { name: name.trim() });
      setName('');
      setShowForm(false);
      await refresh();
    } catch (err) {
      setFormError(err.response?.data?.error ?? 'Could not add player.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorMsg error={error} />;

  const { playerStats, players } = data;

  return (
    <div>
      <PageHeader
        title="Players"
        action={
          <button
            onClick={() => { setShowForm(v => !v); setFormError(null); setName(''); }}
            className="px-4 py-2 bg-purple-primary text-white text-sm font-medium rounded-lg hover:bg-purple-dark transition-colors"
          >
            {showForm ? 'Cancel' : '+ Add player'}
          </button>
        }
      />

      {showForm && (
        <form onSubmit={handleAdd} className="card mb-6 flex items-start gap-4">
          <div className="flex-1">
            <label className="text-xs font-semibold text-gray-muted uppercase tracking-wide block mb-2">
              Player name
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Priya"
              autoFocus
              className="input w-full"
            />
            {formError && <p className="text-sm text-coral mt-2">{formError}</p>}
          </div>
          <button
            type="submit"
            disabled={saving || !name.trim()}
            className="mt-7 px-5 py-2.5 bg-purple-primary text-white text-sm font-medium rounded-lg hover:bg-purple-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Adding...' : 'Add'}
          </button>
        </form>
      )}

      {playerStats.length === 0 ? (
        <p className="text-gray-hint text-sm">No player data yet. Log some sessions first.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {playerStats.map(stat => (
            <PlayerCard key={stat.player} stat={stat} allPlayers={players} />
          ))}
        </div>
      )}
    </div>
  );
}

function Loading() {
  return <div className="flex justify-center items-center h-64 text-gray-muted text-sm">Loading...</div>;
}
function ErrorMsg({ error }) {
  return <div className="text-coral text-sm p-4">{error}</div>;
}
