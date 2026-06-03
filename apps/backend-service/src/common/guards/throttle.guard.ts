/**
 * Throttle guard — rate limiting using Redis sorted set (ZSET) sliding window.
 *
 * When a handler is decorated with @Throttle, this guard:
 * 1. Builds a key from IP + route
 * 2. Uses ZSET to track request timestamps within the sliding window
 * 3. Rejects requests exceeding the limit with 429 status
 *
 * The sliding window approach provides smoother rate limiting compared
 * to fixed windows, avoiding burst issues at window boundaries.
 */

import type { Redis } from 'ioredis';

import type { ThrottleOptions } from '../decorators/throttle.decorator';

import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { THROTTLE_KEY } from '../decorators/throttle.decorator';

/** Get client IP from request headers */
function getClientIp(req: any): string {
  const forwarded = req.headers?.['x-forwarded-for'];
  if (forwarded) {
    return (Array.isArray(forwarded) ? forwarded[0] : forwarded)
      .split(',')[0]
      .trim();
  }
  return req.headers?.['x-real-ip'] || req.ip || '';
}

@Injectable()
export class ThrottleGuard implements CanActivate {
  private readonly logger = new Logger(ThrottleGuard.name);

  constructor(
    private readonly reflector: Reflector,
    @Inject('REDIS_CLIENT') private readonly redis: Redis,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const options = this.reflector.getAllAndOverride<ThrottleOptions>(
      THROTTLE_KEY,
      [context.getHandler(), context.getClass()],
    );

    // No @Throttle decorator — allow
    if (!options) return true;

    const req = context.switchToHttp().getRequest();
    const ip = getClientIp(req);
    const route = req.route?.path || req.url || '';
    const key = `throttle:${ip}:${route}`;

    const now = Date.now();
    const windowStart = now - options.ttl * 1000;

    try {
      // Use Redis pipeline for atomicity
      const pipeline = this.redis.pipeline();

      // Remove entries outside the sliding window
      pipeline.zremrangebyscore(key, 0, windowStart);

      // Count current entries in window
      pipeline.zcard(key);

      // Add current request timestamp
      pipeline.zadd(key, now, `${now}:${Math.random()}`);

      // Set TTL on the key (auto-cleanup)
      pipeline.expire(key, options.ttl);

      const results = await pipeline.exec();

      // zcard result is at index 1
      const currentCount = (results?.[1]?.[1] as number) ?? 0;

      if (currentCount >= options.limit) {
        throw new HttpException(
          {
            code: -1,
            message: '请求过于频繁，请稍后再试',
            error: 'Too Many Requests',
          },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      return true;
    } catch (error) {
      // Re-throw our own HttpException
      if (error instanceof HttpException) {
        throw error;
      }
      // If Redis fails, allow the request (fail-open)
      this.logger.error('Throttle guard Redis error, allowing request', error);
      return true;
    }
  }
}
