import { Controller, Get, Query } from '@nestjs/common';
import { REDIS_TOP_N } from '../redis/redis.constants';
import { LeaderboardLiveQueryDto } from './dto/leaderboard-live-query.dto';
import { LeaderboardService } from './leaderboard.service';
import type { LeaderboardEntry } from './leaderboard.types';

@Controller()
export class LeaderboardController {
  constructor(private readonly leaderboardService: LeaderboardService) {}

  @Get('leaderboard/live')
  async getLiveLeaderboard(
    @Query() query: LeaderboardLiveQueryDto,
  ): Promise<{ source: 'redis'; data: LeaderboardEntry[] }> {
    const limit = query.limit ?? REDIS_TOP_N;
    const data = await this.leaderboardService.getLiveLeaderboard(limit);
    return { source: 'redis', data };
  }
}
