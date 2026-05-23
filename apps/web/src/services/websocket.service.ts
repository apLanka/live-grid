import { io } from 'socket.io-client';
import { useMemo } from 'react';
import type { LeaderboardEntry } from '../types/leaderboard';

export type LeaderboardUpdateHandler = (entries: LeaderboardEntry[]) => void;

export type WebsocketClient = {
  subscribeLeaderboard: (handler: LeaderboardUpdateHandler) => void;
  unsubscribeLeaderboard: (handler: LeaderboardUpdateHandler) => void;
  disconnect: () => void;
  isConnected: () => boolean;
};

const API_WS_URL =
  import.meta.env.VITE_API_WS_URL ??
  (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000');

let singletonClient: WebsocketClient | null = null;

export function createWebsocketClient(): WebsocketClient {
  if (singletonClient) return singletonClient;

  const nsSocket = io(`${API_WS_URL}/leaderboard`, {
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 500,
    reconnectionDelayMax: 10_000,
    timeout: 20_000,
  });

  // Re-emit subscribe on every (re)connect so the server always
  // has this client in the subscribers room.
  nsSocket.on('connect', () => {
    nsSocket.emit('leaderboard:subscribe');
  });

  singletonClient = {
    subscribeLeaderboard: (handler: LeaderboardUpdateHandler) => {
      nsSocket.on('leaderboard:update', handler);
      // If already connected, subscribe immediately; otherwise the
      // 'connect' handler above will emit it once the socket is ready.
      if (nsSocket.connected) {
        nsSocket.emit('leaderboard:subscribe');
      }
    },
    unsubscribeLeaderboard: (handler: LeaderboardUpdateHandler) => {
      nsSocket.off('leaderboard:update', handler);
    },
    disconnect: () => {
      nsSocket.removeAllListeners();
      nsSocket.disconnect();
      singletonClient = null;
    },
    isConnected: () => nsSocket.connected,
  };

  return singletonClient;
}

export function useWebsocketClient(): WebsocketClient {
  // Stable instance across renders (and across components via singleton).
  return useMemo(() => createWebsocketClient(), []);
}
