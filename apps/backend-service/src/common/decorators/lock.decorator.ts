/**
 * Distributed Lock decorator — ensures only one instance of a handler
 * executes at a time across multiple server instances.
 *
 * Uses Redis SET NX EX for lock acquisition with automatic expiration.
 *
 * Usage:
 *   @DistributedLock({ key: 'order:process' })
 *   @DistributedLock({ key: 'order:{id}', timeout: 5, expire: 60 })
 */

import { SetMetadata } from '@nestjs/common';

export const LOCK_KEY = 'distributedLock';

export interface DistributedLockOptions {
  /**
   * Lock name. Supports placeholders:
   *   {id}     — First route param (req.params.id)
   *   {userId} — Authenticated user ID
   *
   * Example: `order:{id}` → `lock:order:123`
   */
  key: string;

  /**
   * Maximum time in seconds to wait for acquiring the lock.
   * Throws BusinessException if lock cannot be acquired within this time.
   * Default: 10
   */
  timeout?: number;

  /**
   * Lock auto-release time in seconds.
   * The lock is automatically released after this duration to prevent deadlocks.
   * Default: 30
   */
  expire?: number;
}

/**
 * @DistributedLock decorator — attach to a controller method to ensure
 * only one request can execute at a time for the given lock key.
 */
export const DistributedLock = (options: DistributedLockOptions) =>
  SetMetadata(LOCK_KEY, {
    key: options.key,
    timeout: options.timeout ?? 10,
    expire: options.expire ?? 30,
  });
