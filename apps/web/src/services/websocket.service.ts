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

const API_WS_URL = import.meta.env.VITE_API_WS_URL ?? 'http://localhost:3000';

export function createWebsocketClient(): WebsocketClient {
  const baseSocket = io(API_WS_URL, {
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 500,
    reconnectionDelayMax: 10_000,
    timeout: 20_000,
  });

  const nsSocket = baseSocket.io.socket('/leaderboard');

  return {
    subscribeLeaderboard: (handler: LeaderboardUpdateHandler) => {
      nsSocket.on('leaderboard:update', handler);
      // Per protocol: subscribe has no payload.
      nsSocket.emit('leaderboard:subscribe');
    },
    unsubscribeLeaderboard: (handler: LeaderboardUpdateHandler) => {
      nsSocket.off('leaderboard:update', handler);
    },
    disconnect: () => {
      nsSocket.removeAllListeners();
      baseSocket.disconnect();
    },
    isConnected: () => baseSocket.connected,
  };
}

export function useWebsocketClient(): WebsocketClient {
  // Stable instance across renders.
  return useMemo(() => createWebsocketClient(), []);
}
