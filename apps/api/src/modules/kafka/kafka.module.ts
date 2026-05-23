import { Module, Logger, OnModuleInit, Injectable, forwardRef } from '@nestjs/common';
import { Kafka, logLevel } from 'kafkajs';
import {
  KAFKA_BROKER,
  KAFKA_GROUP_ID,
  KAFKA_TOPIC_DLQ,
  KAFKA_TOPIC_SCORE_EVENTS,
} from './kafka.constants';
import { ScoreEventsConsumerController } from './score-events.consumer.controller';
import { KafkaDlqProducerService } from './kafka-dlq-producer.service';
import { KafkaScoreEventsProducerService } from './kafka-score-events-producer.service';
import { LeaderboardModule } from '../leaderboard/leaderboard.module';
import { WebsocketModule } from '../websocket/websocket.module';
import { AuditModule } from '../audit/audit.module';
import { MetricsModule } from '../metrics/metrics.module';

@Injectable()
class KafkaTopicInitializerService implements OnModuleInit {
  private readonly logger = new Logger(KafkaTopicInitializerService.name);

  async onModuleInit() {
    const kafka = new Kafka({
      clientId: `live-grid-api-${KAFKA_GROUP_ID}-admin`,
      brokers: [KAFKA_BROKER],
      logLevel: logLevel.ERROR,
    });

    const admin = kafka.admin();
    await admin.connect();

    try {
      await admin.createTopics({
        topics: [
          {
            topic: KAFKA_TOPIC_SCORE_EVENTS,
            numPartitions: 1,
            replicationFactor: 1,
          },
          {
            topic: KAFKA_TOPIC_DLQ,
            numPartitions: 1,
            replicationFactor: 1,
          },
        ],
      });
      this.logger.log(`Ensured Kafka topics: ${KAFKA_TOPIC_SCORE_EVENTS}, ${KAFKA_TOPIC_DLQ}`);
    } catch (err: unknown) {
      const errRecord = err as Record<string, unknown>;
      const message = typeof errRecord.message === 'string' ? errRecord.message : '';
      const type = typeof errRecord.type === 'string' ? errRecord.type : '';
      const alreadyExists =
        type === 'TOPIC_ALREADY_EXISTS' ||
        message.includes('already exists') ||
        message.includes('TopicExists');

      if (!alreadyExists) {
        throw err;
      }

      this.logger.log(
        `Kafka topics already exist: ${KAFKA_TOPIC_SCORE_EVENTS}, ${KAFKA_TOPIC_DLQ}`,
      );
    } finally {
      await admin.disconnect();
    }
  }
}

@Module({
  imports: [
    forwardRef(() => LeaderboardModule),
    forwardRef(() => WebsocketModule),
    forwardRef(() => AuditModule),
    MetricsModule,
  ],
  controllers: [ScoreEventsConsumerController],
  providers: [
    KafkaTopicInitializerService,
    KafkaDlqProducerService,
    KafkaScoreEventsProducerService,
  ],
  exports: [KafkaScoreEventsProducerService],
})
export class KafkaModule {}
