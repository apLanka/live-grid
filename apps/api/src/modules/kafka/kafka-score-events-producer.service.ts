import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Kafka, logLevel, Producer } from 'kafkajs';
import { randomUUID } from 'crypto';
import { KAFKA_BROKER, KAFKA_GROUP_ID, KAFKA_TOPIC_SCORE_EVENTS } from './kafka.constants';
import { ScoreEventDto } from '../../common/dto/score-event.dto';

export type ScoreEventPayload = Omit<ScoreEventDto, 'eventId'> & { eventId?: string };

@Injectable()
export class KafkaScoreEventsProducerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(KafkaScoreEventsProducerService.name);
  private producer!: Producer;

  async onModuleInit() {
    const kafka = new Kafka({
      clientId: `live-grid-api-${KAFKA_GROUP_ID}-score-events-producer`,
      brokers: [KAFKA_BROKER],
      logLevel: logLevel.ERROR,
    });

    this.producer = kafka.producer();
    await this.producer.connect();
    this.logger.log(`Kafka producer connected for "${KAFKA_TOPIC_SCORE_EVENTS}"`);
  }

  async onModuleDestroy() {
    if (this.producer) {
      await this.producer.disconnect();
    }
  }

  async publishScoreEvent(payload: ScoreEventPayload): Promise<string> {
    const eventId = payload.eventId ?? randomUUID();

    const event: ScoreEventDto = {
      eventId,
      userId: payload.userId,
      username: payload.username,
      score: payload.score,
      timestamp: payload.timestamp,
    };

    await this.producer.send({
      topic: KAFKA_TOPIC_SCORE_EVENTS,
      messages: [
        {
          key: event.userId,
          value: JSON.stringify(event),
        },
      ],
    });

    return eventId;
  }
}
