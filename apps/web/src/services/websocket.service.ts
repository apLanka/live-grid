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

let singletonClient: WebsocketClient | null = null;

export function createWebsocketClient(): WebsocketClient {
  if (singletonClient) return singletonClient;

  const baseSocket = io(API_WS_URL, {
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 500,
    reconnectionDelayMax: 10_000,
    timeout: 20_000,
  });

  const nsSocket = baseSocket.io.socket('/leaderboard');

  singletonClient = {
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
      singletonClient = null;
    },
    isConnected: () => baseSocket.connected,
  };

  return singletonClient;
}

export function useWebsocketClient(): WebsocketClient {
  // Stable instance across renders (and across components via singleton).
  return useMemo(() => createWebsocketClient(), []);
}
