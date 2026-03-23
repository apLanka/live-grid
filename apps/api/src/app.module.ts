import { Module } from '@nestjs/common';
import { HealthModule } from './modules/health/health.module';
import { KafkaModule } from './modules/kafka/kafka.module';
import { LeaderboardModule } from './modules/leaderboard/leaderboard.module';
import { WebsocketModule } from './modules/websocket/websocket.module';

@Module({
  imports: [HealthModule, KafkaModule, LeaderboardModule, WebsocketModule],
})
export class AppModule {}
