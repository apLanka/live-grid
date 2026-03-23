import { Module } from '@nestjs/common';
import { HealthModule } from './modules/health/health.module';
import { KafkaModule } from './modules/kafka/kafka.module';

@Module({
  imports: [HealthModule, KafkaModule],
})
export class AppModule {}
