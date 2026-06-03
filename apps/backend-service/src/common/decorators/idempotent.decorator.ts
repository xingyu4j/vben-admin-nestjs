/**
 * Idempotent decorator — prevents duplicate submissions for the same request.
 *
 * Uses Redis to store a unique key per user + method + URL combination.
 * If the key already exists, the request is rejected with a business error.
 *
 * Usage:
 *   @Idempotent()                              // defaults
 *   @Idempotent({ timeout: 30 })               // 30-second window
 *   @Idempotent({ key: 'custom:key' })         // custom key
 */

import { SetMetadata } from '@nestjs/common';

export const IDEMPOTENT_KEY = 'idempotent';

export interface IdempotentOptions {
  /**
   * Custom idempotent key. Supports placeholders:
   *   {method} — HTTP method (GET, POST, etc.)
   *   {url}    — Request URL path
   *   {userId} — Authenticated user ID
   *
   * Default: `{method}:{url}:{userId}`
   */
  key?: string;

  /** Error message when duplicate submission is detected */
  message?: string;

  /** Time window in seconds to consider a request as duplicate (default: 10) */
  timeout?: number;
}

/**
 * @Idempotent decorator — attach to a controller method to prevent
 * duplicate submissions within the configured time window.
 */
export const Idempotent = (options: IdempotentOptions = {}) =>
  SetMetadata(IDEMPOTENT_KEY, {
    key: options.key ?? '{method}:{url}:{userId}',
    message: options.message ?? '请勿重复提交',
    timeout: options.timeout ?? 10,
  });
