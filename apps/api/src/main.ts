import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';
import {
  KAFKA_BROKER,
  KAFKA_GROUP_ID,
  KAFKA_CONSUMER_CONCURRENCY,
  KAFKA_SESSION_TIMEOUT,
  KAFKA_HEARTBEAT_INTERVAL,
} from './modules/kafka/kafka.constants';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Kafka consumer (score-events) runs as a Nest microservice.
  app.connectMicroservice({
    transport: Transport.KAFKA,
    options: {
      client: {
        clientId: 'live-grid-api',
        brokers: [KAFKA_BROKER],
      },
      consumer: {
        groupId: KAFKA_GROUP_ID,
        allowAutoTopicCreation: true,
        sessionTimeout: KAFKA_SESSION_TIMEOUT,
        heartbeatInterval: KAFKA_HEARTBEAT_INTERVAL,
      },
      run: {
        partitionsConsumedConcurrently: KAFKA_CONSUMER_CONCURRENCY,
      },
    },
  });

  app.startAllMicroservices();

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`LiveGrid API running on port ${port}`);
}

bootstrap();
