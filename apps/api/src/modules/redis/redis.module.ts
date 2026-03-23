import { Module, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT, REDIS_HOST, REDIS_PASSWORD, REDIS_PORT } from './redis.constants';

class RedisClientProvider implements OnModuleInit, OnModuleDestroy {
  private client: Redis | null = null;

  onModuleInit = async () => {
    const redis = new Redis({
      host: REDIS_HOST,
      port: REDIS_PORT,
      password: REDIS_PASSWORD || undefined,
      lazyConnect: true,
    });

    await redis.connect();
    await redis.ping();

    this.client = redis;
  };

  onModuleDestroy = async () => {
    if (this.client) {
      await this.client.disconnect();
      this.client = null;
    }
  };

  getClient() {
    if (!this.client) {
      throw new Error('Redis client not initialized');
    }
    return this.client;
  }
}

const redisClientProvider = new RedisClientProvider();

@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      useFactory: async () => {
        await redisClientProvider.onModuleInit();
        return redisClientProvider.getClient();
      },
    },
  ],
  exports: [REDIS_CLIENT],
})
export class RedisModule {}
