import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Kafka, logLevel, Producer } from 'kafkajs';
import { KAFKA_BROKER, KAFKA_GROUP_ID, KAFKA_TOPIC_DLQ } from './kafka.constants';

export type DlqPublishPayload = {
  errorMessages: string[];
  rawPayload: unknown;
  receivedAt: string;
};

@Injectable()
export class KafkaDlqProducerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(KafkaDlqProducerService.name);
  private producer!: Producer;

  async onModuleInit() {
    const kafka = new Kafka({
      clientId: `live-grid-api-${KAFKA_GROUP_ID}-dlq-producer`,
      brokers: [KAFKA_BROKER],
      logLevel: logLevel.ERROR,
    });

    this.producer = kafka.producer();
    await this.producer.connect();
  }

  async onModuleDestroy() {
    if (this.producer) {
      await this.producer.disconnect();
    }
  }

  async publishInvalidScoreEvent(payload: DlqPublishPayload) {
    let key: string | undefined;
    if (payload.rawPayload && typeof payload.rawPayload === 'object') {
      const maybeUserId = (payload.rawPayload as Record<string, unknown>).userId;
      if (typeof maybeUserId === 'string') {
        key = maybeUserId;
      }
    }

    await this.producer.send({
      topic: KAFKA_TOPIC_DLQ,
      messages: [
        {
          key,
          value: JSON.stringify(payload),
        },
      ],
    });

    this.logger.debug(`Published invalid score event to DLQ ("${KAFKA_TOPIC_DLQ}")`);
  }
}
