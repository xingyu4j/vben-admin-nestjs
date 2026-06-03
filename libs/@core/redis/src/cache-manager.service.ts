/**
 * Cache Manager Service — abstraction over Redis with namespace support.
 *
 * All keys are automatically prefixed with a configurable namespace
 * (env: CACHE_PREFIX, default: 'vben').
 * Default TTL is configurable via env: CACHE_DEFAULT_TTL (default: 300s = 5min).
 *
 * Usage:
 *   constructor(private readonly cache: CacheManagerService) {}
 *
 *   // Get cached value
 *   const user = await this.cache.get<User>('user:123');
 *
 *   // Set with custom TTL (seconds)
 *   await this.cache.set('user:123', user, 600);
 *
 *   // Get or set pattern
 *   const config = await this.cache.getOrSet('config:all', () => this.loadConfig(), 3600);
 *
 *   // Delete by pattern
 *   await this.cache.delByPattern('user:*');
 */

import type Redis from 'ioredis';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CacheManagerService {
  private readonly defaultTtl: number;
  private readonly logger = new Logger(CacheManagerService.name);
  private readonly prefix: string;

  constructor(
    @Inject('REDIS_CLIENT')
    private readonly redis: Redis,
    private readonly config: ConfigService,
  ) {
    this.prefix = this.config.get('CACHE_PREFIX', 'vben');
    this.defaultTtl = this.config.get<number>('CACHE_DEFAULT_TTL', 300);
  }

  /**
   * Delete a single cache key.
   */
  async del(key: string): Promise<void> {
    try {
      await this.redis.del(this.buildKey(key));
    } catch (error) {
      this.logger.error(`Cache DEL failed for key: ${key}`, error);
    }
  }

  /**
   * Delete all keys matching a pattern.
   * Uses SCAN to avoid blocking Redis.
   *
   * @param pattern - Glob pattern (e.g., 'user:*'). Prefix is added automatically.
   */
  async delByPattern(pattern: string): Promise<void> {
    try {
      const fullPattern = this.buildKey(pattern);
      let cursor = '0';

      do {
        const [nextCursor, keys] = await this.redis.scan(
          cursor,
          'MATCH',
          fullPattern,
          'COUNT',
          100,
        );
        cursor = nextCursor;

        if (keys.length > 0) {
          await this.redis.del(...keys);
        }
      } while (cursor !== '0');
    } catch (error) {
      this.logger.error(
        `Cache DEL_BY_PATTERN failed for pattern: ${pattern}`,
        error,
      );
    }
  }

  /**
   * Get a cached value by key.
   * Returns null if the key does not exist or has expired.
   */
  async get<T = any>(key: string): Promise<null | T> {
    try {
      const raw = await this.redis.get(this.buildKey(key));
      if (raw === null) return null;
      return JSON.parse(raw) as T;
    } catch (error) {
      this.logger.error(`Cache GET failed for key: ${key}`, error);
      return null;
    }
  }

  /**
   * Get a value from cache, or compute and cache it if missing.
   *
   * @param key     - Cache key
   * @param factory - Async function to produce the value on cache miss
   * @param ttl     - Time-to-live in seconds (default: CACHE_DEFAULT_TTL)
   * @returns The cached or freshly computed value
   */
  async getOrSet<T = any>(
    key: string,
    factory: () => Promise<T>,
    ttl?: number,
  ): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) {
      return cached;
    }

    const value = await factory();
    await this.set(key, value, ttl);
    return value;
  }

  /**
   * Set a value in the cache.
   * @param key   - Cache key (namespace prefix is added automatically)
   * @param value - Value to cache (will be JSON-serialized)
   * @param ttl   - Time-to-live in seconds (default: CACHE_DEFAULT_TTL)
   */
  async set(key: string, value: any, ttl?: number): Promise<void> {
    try {
      const fullKey = this.buildKey(key);
      const serialized = JSON.stringify(value);
      const effectiveTtl = ttl ?? this.defaultTtl;

      effectiveTtl > 0
        ? await this.redis.setex(fullKey, effectiveTtl, serialized)
        : await this.redis.set(fullKey, serialized);
    } catch (error) {
      this.logger.error(`Cache SET failed for key: ${key}`, error);
    }
  }

  /**
   * Build the full Redis key with namespace prefix.
   */
  private buildKey(key: string): string {
    return `${this.prefix}:${key}`;
  }
}
