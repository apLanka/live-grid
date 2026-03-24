import { Module } from '@nestjs/common';
import { HealthModule } from './modules/health/health.module';
import { KafkaModule } from './modules/kafka/kafka.module';
import { LeaderboardModule } from './modules/leaderboard/leaderboard.module';
import { WebsocketModule } from './modules/websocket/websocket.module';
import { AuditModule } from './modules/audit/audit.module';
import { MetricsModule } from './modules/metrics/metrics.module';

@Module({
  imports: [
    HealthModule,
    KafkaModule,
    LeaderboardModule,
    WebsocketModule,
    AuditModule,
    MetricsModule,
  ],
})
export class AppModule {}
