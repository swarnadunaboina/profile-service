// src/redis/redis-api.client.ts
//
// Thin HTTP client that calls the central redis-service (port 3005).
// Used in profile-service for profile data caching and cache invalidation.
//
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class RedisApiClient {
  private readonly http: AxiosInstance;
  private readonly logger = new Logger(RedisApiClient.name);

  constructor(private readonly config: ConfigService) {
    const baseURL =
      this.config.get<string>('endPoints.redisServiceApi') ||
      process.env.REDIS_SERVICE_URL ||
      'http://localhost:3005';
    this.http = axios.create({ baseURL, timeout: 5000 });
    this.logger.log(`Redis Service URL: ${baseURL}`);
  }

  async cacheSet(key: string, value: string, ttlSeconds?: number): Promise<void> {
    await this.http.post('/cache/set', { key, value, ttlSeconds }).catch(this.warn('cacheSet'));
  }

  async cacheGet(key: string): Promise<string | null> {
    try {
      const res = await this.http.get(`/cache/get/${encodeURIComponent(key)}`);
      return res.data?.value ?? null;
    } catch {
      return null;
    }
  }

  async cacheDel(key: string): Promise<void> {
    await this.http.delete(`/cache/del/${encodeURIComponent(key)}`).catch(this.warn('cacheDel'));
  }

  async cacheExists(key: string): Promise<boolean> {
    try {
      const res = await this.http.get(`/cache/exists/${encodeURIComponent(key)}`);
      return res.data?.exists ?? false;
    } catch {
      return false;
    }
  }

  private warn(method: string) {
    return (err: any) =>
      this.logger.warn(`[RedisApiClient.${method}] Redis call failed (non-critical): ${err?.message}`);
  }
}
