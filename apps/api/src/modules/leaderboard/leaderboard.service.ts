import { Inject, Injectable } from '@nestjs/common';
import { ScoreEventDto } from '../../common/dto/score-event.dto';
import { REDIS_CLIENT } from '../redis/redis.constants';
import {
  LEADERBOARD_USERS_HASH_KEY,
  LEADERBOARD_ZSET_KEY,
  SCORE_SCALE,
} from './leaderboard.constants';
import { LeaderboardEntry } from './leaderboard.types';
import type Redis from 'ioredis';

@Injectable()
export class LeaderboardService {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async applyScoreEvent(event: ScoreEventDto): Promise<void> {
    const timestampMs = Date.parse(event.timestamp);
    if (!Number.isFinite(timestampMs)) {
      throw new Error(`Invalid timestamp: ${event.timestamp}`);
    }

    const rawScore = Math.trunc(event.score);
    const compositeScore = rawScore * SCORE_SCALE + (SCORE_SCALE - timestampMs);

    // ZADD GT ensures the leaderboard only moves upward based on the composite score.
    await this.redis.zadd(LEADERBOARD_ZSET_KEY, 'GT', compositeScore, event.userId);
    await this.redis.hset(LEADERBOARD_USERS_HASH_KEY, event.userId, event.username);
  }

  async getLiveLeaderboard(limit: number): Promise<LeaderboardEntry[]> {
    const zrange = await this.redis.zrevrange(LEADERBOARD_ZSET_KEY, 0, limit - 1, 'WITHSCORES');

    if (zrange.length === 0) return [];

    const userIds: string[] = [];
    const compositeScores: number[] = [];
    for (let i = 0; i < zrange.length; i += 2) {
      userIds.push(zrange[i]);
      compositeScores.push(Number(zrange[i + 1]));
    }

    const usernames = await this.redis.hmget(LEADERBOARD_USERS_HASH_KEY, ...userIds);

    const entries: LeaderboardEntry[] = userIds.map((userId, idx) => {
      const recoveredScore = Math.floor(compositeScores[idx] / SCORE_SCALE);
      return {
        rank: idx + 1,
        userId,
        username: usernames[idx] ?? null,
        score: recoveredScore,
      };
    });

    return entries;
  }
}
