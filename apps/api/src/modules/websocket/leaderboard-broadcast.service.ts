import { Injectable, Logger } from '@nestjs/common';
import { LeaderboardService } from '../leaderboard/leaderboard.service';
import { LeaderboardGateway } from './leaderboard.gateway';
import { REDIS_TOP_N } from '../redis/redis.constants';
import { MetricsService } from '../metrics/metrics.service';

@Injectable()
export class LeaderboardBroadcastService {
  private readonly logger = new Logger(LeaderboardBroadcastService.name);
  private readonly BATCH_WINDOW_MS = 50;
  private pendingBroadcast = false;
  private broadcastTimeout: NodeJS.Timeout | null = null;

  constructor(
    private readonly leaderboardService: LeaderboardService,
    private readonly leaderboardGateway: LeaderboardGateway,
  ) {}

  async requestBroadcast(): Promise<void> {
    if (this.pendingBroadcast) {
      return;
    }

    this.pendingBroadcast = true;

    if (this.broadcastTimeout) {
      clearTimeout(this.broadcastTimeout);
    }

    this.broadcastTimeout = setTimeout(() => {
      this.executeBatchedBroadcast();
    }, this.BATCH_WINDOW_MS);
  }

  private async executeBatchedBroadcast(): Promise<void> {
    this.pendingBroadcast = false;
    this.broadcastTimeout = null;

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

  destroy(): void {
    if (this.broadcastTimeout) {
      clearTimeout(this.broadcastTimeout);
      this.broadcastTimeout = null;
    }
  }
}
