import { NestFactory } from '@nestjs/core';
import { Transport } from '@nestjs/microservices';
import { Kafka } from 'kafkajs';
import crypto from 'crypto';
import { AppModule } from '../../app.module';
import { KAFKA_BROKER, KAFKA_GROUP_ID, KAFKA_TOPIC_SCORE_EVENTS } from './kafka.constants';
import { ScoreEventsConsumerController } from './score-events.consumer.controller';

const shouldRun =
  process.env.RUN_KAFKA_INTEGRATION_TESTS === '1' ||
  process.env.RUN_KAFKA_INTEGRATION_TESTS === 'true';

const describeBlock = shouldRun ? describe : describe.skip;

describeBlock('Kafka integration: score-events consumer', () => {
  it('consumes a valid ScoreEvent from Kafka', async () => {
    jest.setTimeout(30_000);

    const app = await NestFactory.create(AppModule, { logger: false });
    app.connectMicroservice({
      transport: Transport.KAFKA,
      options: {
        client: {
          clientId: 'live-grid-api-test',
          brokers: [KAFKA_BROKER],
        },
        consumer: {
          groupId: KAFKA_GROUP_ID,
          allowAutoTopicCreation: true,
        },
      },
    });
    app.startAllMicroservices();

    await app.init();

    const controller = app.get<ScoreEventsConsumerController>(ScoreEventsConsumerController);

    const expectedEventId = crypto.randomUUID();

    const received = new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Timed out waiting for consumer callback'));
      }, 15_000);

      controller.setOnValidMessageCallback((event) => {
        if (event.eventId === expectedEventId) {
          clearTimeout(timeout);
          resolve();
        }
      });
    });

    const kafka = new Kafka({
      clientId: 'live-grid-integration-test-producer',
      brokers: [KAFKA_BROKER],
    });
    const producer = kafka.producer();
    await producer.connect();

    await producer.send({
      topic: KAFKA_TOPIC_SCORE_EVENTS,
      messages: [
        {
          key: 'usr_integration',
          value: JSON.stringify({
            eventId: expectedEventId,
            userId: 'usr_integration',
            username: 'IntegrationPlayer',
            score: 123,
            timestamp: new Date().toISOString(),
          }),
        },
      ],
    });

    await received;

    await producer.disconnect();
    await app.close();
  });
});
