import { Injectable, Logger } from '@nestjs/common';
import { LeaderboardService } from '../leaderboard/leaderboard.service';
import { LeaderboardGateway } from './leaderboard.gateway';
import { REDIS_TOP_N } from '../redis/redis.constants';

@Injectable()
export class LeaderboardFanoutService {
  private readonly logger = new Logger(LeaderboardFanoutService.name);

  constructor(
    private readonly leaderboardService: LeaderboardService,
    private readonly leaderboardGateway: LeaderboardGateway,
  ) {}

  async broadcastLeaderboardUpdate(): Promise<void> {
    try {
      const entries = await this.leaderboardService.getLiveLeaderboard(REDIS_TOP_N);
      this.leaderboardGateway.broadcastLeaderboardUpdate(entries);
    } catch (err) {
      this.logger.error(
        `Failed to broadcast leaderboard update: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
    }
  }
}
