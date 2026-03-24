export const REDIS_HOST = process.env.REDIS_HOST?.trim() ?? 'localhost';

export const REDIS_PORT = (() => {
  const raw = process.env.REDIS_PORT?.trim();
  const parsed = raw ? Number(raw) : 6379;
  return Number.isFinite(parsed) ? parsed : 6379;
})();

export const REDIS_PASSWORD = process.env.REDIS_PASSWORD?.trim() ?? '';

export const REDIS_LEADERBOARD_KEY = process.env.REDIS_LEADERBOARD_KEY?.trim() ?? 'leaderboard';

export const REDIS_TOP_N = (() => {
  const raw = process.env.REDIS_TOP_N?.trim();
  const parsed = raw ? Number(raw) : 100;
  return Number.isFinite(parsed) ? Math.floor(parsed) : 100;
})();

export const REDIS_MAX_CONNECTIONS = parseInt(process.env.REDIS_MAX_CONNECTIONS ?? '50', 10);

export const REDIS_CONNECT_TIMEOUT = parseInt(process.env.REDIS_CONNECT_TIMEOUT ?? '10000', 10);

export const REDIS_COMMAND_TIMEOUT = parseInt(process.env.REDIS_COMMAND_TIMEOUT ?? '5000', 10);

export const REDIS_CLIENT = Symbol('REDIS_CLIENT');
