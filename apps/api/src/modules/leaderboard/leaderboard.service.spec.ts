import { Test } from '@nestjs/testing';
import type Redis from 'ioredis';
import { ScoreEventDto } from '../../common/dto/score-event.dto';
import { REDIS_CLIENT } from '../redis/redis.constants';
import {
  LEADERBOARD_USERS_HASH_KEY,
  LEADERBOARD_ZSET_KEY,
  SCORE_SCALE,
} from './leaderboard.constants';
import { LeaderboardService } from './leaderboard.service';

describe('LeaderboardService', () => {
  const mockRedis = {
    zadd: jest.fn(),
    hset: jest.fn(),
    zrevrange: jest.fn(),
    hmget: jest.fn(),
  } as unknown as Redis;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('applyScoreEvent should write composite ZSET score with GT and store username', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [LeaderboardService, { provide: REDIS_CLIENT, useValue: mockRedis }],
    }).compile();

    const service = moduleRef.get(LeaderboardService);

    const event: ScoreEventDto = {
      eventId: '3f2a1b7c-9e84-4d2f-a1b3-0c9f8e7d6a5b',
      userId: 'usr_abc',
      username: 'PlayerOne',
      score: 100,
      timestamp: '2026-03-23T02:47:12Z',
    };

    const timestampMs = Date.parse(event.timestamp);
    const rawScore = Math.trunc(event.score);
    const compositeScore = rawScore * SCORE_SCALE + (SCORE_SCALE - timestampMs);

    await service.applyScoreEvent(event);

    expect(mockRedis.zadd).toHaveBeenCalledWith(
      LEADERBOARD_ZSET_KEY,
      'GT',
      compositeScore,
      event.userId,
    );
    expect(mockRedis.hset).toHaveBeenCalledWith(
      LEADERBOARD_USERS_HASH_KEY,
      event.userId,
      event.username,
    );
  });

  it('applyScoreEvent should generate higher composite score for earlier timestamps when raw score matches', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [LeaderboardService, { provide: REDIS_CLIENT, useValue: mockRedis }],
    }).compile();

    const service = moduleRef.get(LeaderboardService);

    const base = {
      eventId: '3f2a1b7c-9e84-4d2f-a1b3-0c9f8e7d6a5b',
      userId: 'usr_abc',
      username: 'PlayerOne',
      score: 100,
    } as Omit<ScoreEventDto, 'timestamp'> & { timestamp?: string };

    const early = { ...base, timestamp: '2026-03-23T02:47:12Z' } as ScoreEventDto;
    const late = { ...base, timestamp: '2026-03-23T02:48:12Z' } as ScoreEventDto;

    await service.applyScoreEvent(early);
    await service.applyScoreEvent(late);

    const firstComposite = (mockRedis.zadd as jest.Mock).mock.calls[0][2] as number;
    const secondComposite = (mockRedis.zadd as jest.Mock).mock.calls[1][2] as number;

    expect(firstComposite).toBeGreaterThan(secondComposite);
  });

  it('getLiveLeaderboard should return ranked entries and recover raw score', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [LeaderboardService, { provide: REDIS_CLIENT, useValue: mockRedis }],
    }).compile();

    const service = moduleRef.get(LeaderboardService);

    const user1 = 'usr_1';
    const user2 = 'usr_2';
    const rawScore1 = 200;
    const rawScore2 = 150;
    const ts1 = Date.parse('2026-03-23T02:47:12Z');
    const ts2 = Date.parse('2026-03-23T02:47:13Z');

    const composite1 = rawScore1 * SCORE_SCALE + (SCORE_SCALE - ts1);
    const composite2 = rawScore2 * SCORE_SCALE + (SCORE_SCALE - ts2);

    (mockRedis.zrevrange as any).mockResolvedValue([
      user1,
      String(composite1),
      user2,
      String(composite2),
    ]);
    (mockRedis.hmget as any).mockResolvedValue(['Alice', 'Bob']);

    const entries = await service.getLiveLeaderboard(2);

    expect(mockRedis.zrevrange).toHaveBeenCalledWith(LEADERBOARD_ZSET_KEY, 0, 1, 'WITHSCORES');
    expect(mockRedis.hmget).toHaveBeenCalledWith(LEADERBOARD_USERS_HASH_KEY, user1, user2);

    expect(entries).toEqual([
      { rank: 1, userId: user1, username: 'Alice', score: rawScore1 },
      { rank: 2, userId: user2, username: 'Bob', score: rawScore2 },
    ]);
  });
});
