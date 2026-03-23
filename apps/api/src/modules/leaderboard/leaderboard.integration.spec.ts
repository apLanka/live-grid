import { NestFactory } from '@nestjs/core';
import { Transport } from '@nestjs/microservices';
import { Kafka } from 'kafkajs';
import crypto from 'crypto';
import { AppModule } from '../../app.module';
import { KAFKA_BROKER, KAFKA_GROUP_ID, KAFKA_TOPIC_SCORE_EVENTS } from '../kafka/kafka.constants';

const shouldRun =
  process.env.RUN_KAFKA_INTEGRATION_TESTS === '1' ||
  process.env.RUN_KAFKA_INTEGRATION_TESTS === 'true';

const describeBlock = shouldRun ? describe : describe.skip;

describeBlock('Leaderboard integration: Kafka -> Redis -> GET live', () => {
  it('updates Redis and returns the submitted score', async () => {
    jest.setTimeout(60_000);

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

    const server = await app.listen(0);
    const port = (server.address() as any).port as number;

    const kafka = new Kafka({
      clientId: 'live-grid-integration-test-producer',
      brokers: [KAFKA_BROKER],
    });
    const producer = kafka.producer();
    await producer.connect();

    const eventId = crypto.randomUUID();
    const userId = `usr_integration_${eventId.slice(0, 8)}`;
    const username = 'IntegrationPlayer';
    const score = 123;
    const timestamp = new Date().toISOString();

    await producer.send({
      topic: KAFKA_TOPIC_SCORE_EVENTS,
      messages: [
        {
          key: userId,
          value: JSON.stringify({
            eventId,
            userId,
            username,
            score,
            timestamp,
          }),
        },
      ],
    });

    const expected = { userId, username, score };

    let last: any = null;
    for (let i = 0; i < 30; i++) {
      const res = await fetch(`http://127.0.0.1:${port}/leaderboard/live?limit=1`);
      last = await res.json();
      const first = last?.data?.[0];
      if (first?.userId === expected.userId && first?.score === expected.score) {
        break;
      }
      await new Promise((r) => setTimeout(r, 500));
    }

    expect(last?.data?.[0]).toMatchObject({
      userId: expected.userId,
      username: expected.username,
      score: expected.score,
    });

    await producer.disconnect();
    await app.close();
  });
});
