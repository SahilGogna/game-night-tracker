import { createContext, useState, useCallback, useEffect } from 'react';
import axios from 'axios';

axios.defaults.baseURL = import.meta.env.VITE_API_URL ?? '';

export const SheetDataContext = createContext(null);

export function SheetDataProvider({ children }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, playersRes, sessionsRes] = await Promise.all([
        axios.get('/stats/all'),
        axios.get('/players'),
        axios.get('/sessions'),
      ]);
      setData({
        ...statsRes.data,
        players: statsRes.data.players,
        sessions: sessionsRes.data.sessions,
      });
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Could not reach sheet. Check your connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const refresh = useCallback(async () => {
    await fetchAll();
  }, [fetchAll]);

  return (
    <SheetDataContext.Provider value={{ data, loading, error, lastUpdated, refresh }}>
      {children}
    </SheetDataContext.Provider>
  );
}
