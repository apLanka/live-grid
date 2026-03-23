export const LEADERBOARD_NAMESPACE = 'leaderboard';

export const WS_SUBSCRIBE_EVENT = 'leaderboard:subscribe';
export const WS_UPDATE_EVENT = 'leaderboard:update';

// Socket.IO room for subscribed clients.
export const SUBSCRIBERS_ROOM = 'leaderboard:subscribers';

export const WS_CORS_ORIGIN = process.env.WS_CORS_ORIGIN?.trim() ?? 'http://localhost:5173';
