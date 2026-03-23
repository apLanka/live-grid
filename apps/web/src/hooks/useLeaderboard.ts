import { useEffect, useMemo, useState } from 'react';
import { useWebsocketClient } from '../services/websocket.service';
import type { LeaderboardEntry } from '../types/leaderboard';

export function useLeaderboard() {
  const client = useWebsocketClient();
  const [connected, setConnected] = useState(false);
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);

  const handler = useMemo(
    () => (updated: LeaderboardEntry[]) => {
      setEntries(updated);
    },
    [],
  );

  useEffect(() => {
    // Initial snapshot (so the user sees a leaderboard immediately).
    // In dev, Vite proxies `/api/*` to the backend.
    fetch('/api/leaderboard/live?limit=100')
      .then((r) => r.json())
      .then((json) => {
        const data = json?.data;
        if (Array.isArray(data)) setEntries(data as LeaderboardEntry[]);
      })
      .catch(() => {
        // Initial fetch is best-effort; websocket will sync shortly.
      });

    setConnected(client.isConnected());
    client.subscribeLeaderboard(handler);

    const interval = setInterval(() => {
      setConnected(client.isConnected());
    }, 500);

    return () => {
      clearInterval(interval);
      client.unsubscribeLeaderboard(handler);
      client.disconnect();
    };
  }, [client, handler]);

  return { connected, entries };
}
