import { useSheetData } from '../hooks/useSheetData';
import { PageHeader } from '../components/Layout';
import GameCard from '../components/GameCard';

export default function Games() {
  const { data, loading, error } = useSheetData();

  if (loading) return <Loading />;
  if (error) return <ErrorMsg error={error} />;

  const { gameStats } = data;

  return (
    <div>
      <PageHeader title="Games library" />
      <div className="grid grid-cols-3 gap-4">
        <GameCard game="TTR" stats={gameStats.TTR} />
        <GameCard game="Catan" stats={gameStats.Catan} />
        <GameCard game="Sequence" stats={gameStats.Sequence} />
      </div>
    </div>
  );
}

function Loading() {
  return <div className="flex justify-center items-center h-64 text-gray-muted text-sm">Loading...</div>;
}
function ErrorMsg({ error }) {
  return <div className="text-coral text-sm p-4">{error}</div>;
}
