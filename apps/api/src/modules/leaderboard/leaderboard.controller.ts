import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { REDIS_TOP_N } from '../redis/redis.constants';
import { KafkaScoreEventsProducerService } from '../kafka/kafka-score-events-producer.service';
import { LeaderboardLiveQueryDto } from './dto/leaderboard-live-query.dto';
import { ScoreSubmissionDto } from './dto/score-submission.dto';
import { LeaderboardService } from './leaderboard.service';
import type { LeaderboardEntry } from './leaderboard.types';
import { AuditService } from '../audit/audit.service';
import { LeaderboardHistoryQueryDto } from '../audit/dto/leaderboard-history-query.dto';
import { randomUUID } from 'crypto';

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
}
