import { Module, Injectable, Logger, Provider } from '@nestjs/common';
import Redis from 'ioredis';
import {
  REDIS_CLIENT,
  REDIS_HOST,
  REDIS_PASSWORD,
  REDIS_PORT,
  REDIS_CONNECT_TIMEOUT,
  REDIS_COMMAND_TIMEOUT,
} from './redis.constants';

@Injectable()
class RedisClientProvider {
  private client: Redis | null = null;
  private readonly logger = new Logger(RedisClientProvider.name);

  async connect(): Promise<Redis> {
    const tls = process.env.REDIS_TLS === 'true' ? {} : undefined;
    const redis = new Redis({
      host: REDIS_HOST,
      port: REDIS_PORT,
      password: REDIS_PASSWORD || undefined,
      tls,
      maxRetriesPerRequest: 3,
      connectTimeout: REDIS_CONNECT_TIMEOUT,
      commandTimeout: REDIS_COMMAND_TIMEOUT,
      retryStrategy: (times) => {
        if (times > 3) {
          return null;
        }
        return Math.min(times * 200, 2000);
      },
    });

    redis.on('error', (err) => {
      this.logger.error('Redis connection error', err.message);
    });

    try {
      await redis.ping();
      this.logger.log('Redis connected successfully');
    } catch (err) {
      this.logger.error(
        'Redis ping failed on startup; client will retry automatically',
        (err as Error).message,
      );
    }

    this.client = redis;
    return redis;
  }

  async onModuleDestroy(): Promise<void> {
    if (this.client) {
      this.logger.log('Disconnecting Redis client...');
      await this.client.disconnect();
      this.client = null;
    }
  }
}

const redisProvider: Provider = {
  provide: REDIS_CLIENT,
  useFactory: async (provider: RedisClientProvider) => provider.connect(),
  inject: [RedisClientProvider],
};

@Module({
  providers: [RedisClientProvider, redisProvider],
  exports: [REDIS_CLIENT],
})
export class RedisModule {}
