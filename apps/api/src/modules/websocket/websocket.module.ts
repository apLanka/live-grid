import { forwardRef, Module } from '@nestjs/common';
import { LeaderboardModule } from '../leaderboard/leaderboard.module';
import { LeaderboardGateway } from './leaderboard.gateway';
import { LeaderboardFanoutService } from './leaderboard-fanout.service';

@Module({
  imports: [forwardRef(() => LeaderboardModule)],
  providers: [LeaderboardGateway, LeaderboardFanoutService],
  exports: [LeaderboardFanoutService],
})
export class WebsocketModule {}
