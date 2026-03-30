import { useState, useEffect } from 'react';
import { useSheetData } from '../hooks/useSheetData';

export default function RefreshButton() {
  const { refresh, loading, error, lastUpdated } = useSheetData();
  const [status, setStatus] = useState(null); // 'success' | 'error' | null

  useEffect(() => {
    if (!loading && lastUpdated) {
      setStatus(error ? 'error' : 'success');
      const timer = setTimeout(() => setStatus(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [loading, lastUpdated, error]);

  const handleRefresh = async () => {
    setStatus(null);
    await refresh();
  };

  return (
    <div className="flex items-center gap-2">
      {status === 'success' && (
        <span className="text-xs text-teal font-medium animate-fade-in">
          Updated just now
        </span>
      )}
      {status === 'error' && (
        <span className="text-xs text-coral font-medium">
          Could not reach sheet
        </span>
      )}
      <button
        onClick={handleRefresh}
        disabled={loading}
        title="Refresh data"
        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-body border border-gray-border rounded-lg hover:bg-purple-light hover:border-purple-primary hover:text-purple-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <svg
          className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
          />
        </svg>
        Refresh
      </button>
    </div>
  );
}
