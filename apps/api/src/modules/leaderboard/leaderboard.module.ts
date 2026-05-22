import { Module, forwardRef } from '@nestjs/common';
import { RedisModule } from '../redis/redis.module';
import { LeaderboardController } from './leaderboard.controller';
import { LeaderboardService } from './leaderboard.service';
import { KafkaModule } from '../kafka/kafka.module';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [RedisModule, forwardRef(() => KafkaModule), AuditModule],
  controllers: [LeaderboardController],
  providers: [LeaderboardService],
  exports: [LeaderboardService],
})
export class LeaderboardModule {}
