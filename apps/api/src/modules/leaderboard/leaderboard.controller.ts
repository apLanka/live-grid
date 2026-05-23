import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { REDIS_TOP_N } from '../redis/redis.constants';
import { KafkaScoreEventsProducerService } from '../kafka/kafka-score-events-producer.service';
import { LeaderboardLiveQueryDto } from './dto/leaderboard-live-query.dto';
import { ScoreSubmissionDto } from './dto/score-submission.dto';
import { LeaderboardService } from './leaderboard.service';
import type { LeaderboardEntry } from './leaderboard.types';
import { AuditService } from '../audit/audit.service';
import { LeaderboardHistoryQueryDto } from '../audit/dto/leaderboard-history-query.dto';
import { SimulateScoresDto } from './dto/simulate-scores.dto';
import { randomUUID } from 'crypto';
import { faker } from '@faker-js/faker';

@Controller()
export class LeaderboardController {
  constructor(
    private readonly leaderboardService: LeaderboardService,
    private readonly kafkaScoreEventsProducerService: KafkaScoreEventsProducerService,
    private readonly auditService: AuditService,
  ) {}

  @Get('leaderboard/live')
  async getLiveLeaderboard(
    @Query() query: LeaderboardLiveQueryDto,
  ): Promise<{ source: 'redis'; data: LeaderboardEntry[] }> {
    const limit = query.limit ?? REDIS_TOP_N;
    const data = await this.leaderboardService.getLiveLeaderboard(limit);
    return { source: 'redis', data };
  }

  @Post('scores')
  async submitScore(
    @Body() body: ScoreSubmissionDto,
  ): Promise<{ eventId: string; status: 'queued' }> {
    const eventId = randomUUID();
    const timestamp = new Date().toISOString();

    await this.kafkaScoreEventsProducerService.publishScoreEvent({
      eventId,
      userId: body.userId,
      username: body.username,
      score: body.score,
      timestamp,
    });

    return { eventId, status: 'queued' };
  }

  @Get('leaderboard/history')
  async getLeaderboardHistory(@Query() query: LeaderboardHistoryQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 50;
    return this.auditService.getUserHistory(query.userId, page, limit);
  }

  @Post('leaderboard/simulate')
  async simulateScores(@Body() body: SimulateScoresDto) {
    const count = body.count ?? 100;
    const durationSeconds = body.durationSeconds ?? 10;
    const intervalMs = (durationSeconds * 1000) / count;

    // Run asynchronously to not block the request
    (async () => {
      for (let i = 0; i < count; i++) {
        const userId = `sim_${faker.string.uuid()}`;
        const username = faker.internet.userName();
        const score = Math.floor(Math.random() * 10000);

        await this.kafkaScoreEventsProducerService.publishScoreEvent({
          eventId: randomUUID(),
          userId,
          username,
          score,
          timestamp: new Date().toISOString(),
        });

        if (intervalMs > 0) {
          await new Promise((resolve) => setTimeout(resolve, intervalMs));
        }
      }
    })();

    return { status: 'simulating', count, durationSeconds };
  }
}
