/**
 * Throttle decorator — marks a controller/handler with rate limiting options.
 *
 * Uses Redis sorted set (ZSET) for sliding window rate limiting.
 *
 * Usage:
 *   @Throttle({ limit: 10, ttl: 60 })   // max 10 requests per 60 seconds
 *   @Throttle({ limit: 100, ttl: 3600 }) // max 100 requests per hour
 */

import { SetMetadata } from '@nestjs/common';

export const THROTTLE_KEY = 'throttle';

export interface ThrottleOptions {
  /** Maximum number of requests allowed within the time window */
  limit: number;

  /** Time window in seconds */
  ttl: number;
}

/**
 * @Throttle decorator — attach to a controller method or class to enable
 * rate limiting based on IP + route.
 */
export const Throttle = (options: ThrottleOptions) =>
  SetMetadata(THROTTLE_KEY, options);
