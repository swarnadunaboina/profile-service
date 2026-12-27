// src/redis/redis-api.client.ts
//
// Thin HTTP client that calls the central redis-service (port 3005).
// Used in profile-service for profile data caching and cache invalidation.
//
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisApiClient {
  private readonly redis: Redis;
  private readonly logger = new Logger(RedisApiClient.name);

  constructor(private readonly config: ConfigService) {
    this.redis = new Redis({ host: process.env.REDIS_HOST || '127.0.0.1', port: Number(process.env.REDIS_PORT || 6379), username: process.env.REDIS_USERNAME || undefined, password: process.env.REDIS_PASSWORD || undefined, tls: process.env.REDIS_TLS === 'true' ? {} : undefined, maxRetriesPerRequest: 2 });
    this.redis.on('error', error => this.logger.warn(`Redis error: ${error.message}`));
  }

  async cacheSet(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (ttlSeconds) await this.redis.set(key, value, 'EX', ttlSeconds); else await this.redis.set(key, value);
  }

  async cacheGet(key: string): Promise<string | null> {
    try {
      return await this.redis.get(key);
    } catch {
      return null;
    }
  }

  async cacheDel(key: string): Promise<void> {
    await this.redis.del(key).catch(this.warn('cacheDel'));
  }

  async cacheExists(key: string): Promise<boolean> {
    try {
      return (await this.redis.exists(key)) === 1;
    } catch {
      return false;
    }
  }

  private warn(method: string) {
    return (err: any) =>
      this.logger.warn(`[RedisApiClient.${method}] Redis call failed (non-critical): ${err?.message}`);
  }
}
