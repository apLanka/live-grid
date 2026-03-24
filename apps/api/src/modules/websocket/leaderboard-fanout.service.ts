import { Injectable, Logger } from '@nestjs/common';
import { LeaderboardService } from '../leaderboard/leaderboard.service';
import { LeaderboardGateway } from './leaderboard.gateway';
import { REDIS_TOP_N } from '../redis/redis.constants';
import { MetricsService } from '../metrics/metrics.service';

@Injectable()
export class LeaderboardFanoutService {
  private readonly logger = new Logger(LeaderboardFanoutService.name);

  constructor(
    private readonly leaderboardService: LeaderboardService,
    private readonly leaderboardGateway: LeaderboardGateway,
  ) {}

  async broadcastLeaderboardUpdate(): Promise<void> {
    const startTime = Date.now();
    try {
      const entries = await this.leaderboardService.getLiveLeaderboard(REDIS_TOP_N);
      const clientCount = this.leaderboardGateway.getActiveSubscriberCount();
      this.leaderboardGateway.broadcastLeaderboardUpdate(entries);

      const latencyMs = Date.now() - startTime;
      MetricsService.fanoutLatency.observe({ client_count: String(clientCount) }, latencyMs);
    } catch (err) {
      this.logger.error(
        `Failed to broadcast leaderboard update: ${
          err instanceof Error ? err.message : String(err)
        }`,
      );
    }
  }
}
