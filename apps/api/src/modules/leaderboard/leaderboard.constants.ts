import { REDIS_LEADERBOARD_KEY } from '../redis/redis.constants';

export const SCORE_SCALE = 2_000_000_000_000; // Must be > epochMs for predictable floor-based score recovery.

export const LEADERBOARD_ZSET_KEY = REDIS_LEADERBOARD_KEY;
export const LEADERBOARD_USERS_HASH_KEY = `${REDIS_LEADERBOARD_KEY}:users`;
