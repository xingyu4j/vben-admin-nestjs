/**
 * Distributed Lock interceptor — acquires a Redis-based distributed lock
 * before executing the handler, and releases it after completion.
 *
 * Uses Redis SET NX EX for atomic lock acquisition.
 * Spins with retry (every 100ms) until the configured timeout.
 * Only the lock owner can release the lock (uses a unique token).
 */

import type { Redis } from 'ioredis';
import type { Observable } from 'rxjs';

import type { DistributedLockOptions } from '../decorators/lock.decorator';

import { randomUUID } from 'node:crypto';

import { BusinessException } from '@vben/server';

import {
  CallHandler,
  ExecutionContext,
  Inject,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { LOCK_KEY } from '../decorators/lock.decorator';

@Injectable()
export class LockInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LockInterceptor.name);

  constructor(
    private readonly reflector: Reflector,
    @Inject('REDIS_CLIENT') private readonly redis: Redis,
  ) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const options = this.reflector.getAllAndOverride<DistributedLockOptions>(
      LOCK_KEY,
      [context.getHandler(), context.getClass()],
    );

    // No @DistributedLock decorator — skip
    if (!options) return next.handle();

    const req = context.switchToHttp().getRequest();
    const lockKey = `lock:${this.buildKey(options.key, req)}`;
    const lockToken = randomUUID();
    const timeoutMs = (options.timeout ?? 10) * 1000;
    const expireSec = options.expire ?? 30;

    // Spin to acquire lock
    const acquired = await this.acquireLock(
      lockKey,
      lockToken,
      expireSec,
      timeoutMs,
    );
    if (!acquired) {
      throw new BusinessException({
        code: -1,
        msg: '系统繁忙，请稍后重试',
      });
    }

    try {
      return await next.handle().toPromise();
    } finally {
      // Release lock only if we own it
      await this.releaseLock(lockKey, lockToken);
    }
  }

  /**
   * Try to acquire the lock by spinning with retry every 100ms.
   * Returns true if lock was acquired, false if timeout reached.
   */
  private async acquireLock(
    key: string,
    token: string,
    expireSec: number,
    timeoutMs: number,
  ): Promise<boolean> {
    const deadline = Date.now() + timeoutMs;
    const retryInterval = 100; // ms

    while (Date.now() < deadline) {
      // SET key value NX EX expire
      const result = await this.redis.set(key, token, 'EX', expireSec, 'NX');
      if (result === 'OK') {
        return true;
      }
      // Wait before retry
      await this.sleep(retryInterval);
    }

    return false;
  }

  /**
   * Build the lock key by replacing placeholders with request values.
   */
  private buildKey(template: string, req: any): string {
    const userId = req.user?.id ?? 'anonymous';
    const id = req.params?.id ?? '';

    return template
      .replace('{id}', String(id))
      .replace('{userId}', String(userId));
  }

  /**
   * Release the lock only if the current value matches our token.
   * Uses a Lua script for atomicity.
   */
  private async releaseLock(key: string, token: string): Promise<void> {
    try {
      // Lua script: delete key only if value matches token
      const script = `
        if redis.call("get", KEYS[1]) == ARGV[1] then
          return redis.call("del", KEYS[1])
        else
          return 0
        end
      `;
      await this.redis.eval(script, 1, key, token);
    } catch (error) {
      this.logger.error(`Failed to release lock: ${key}`, error);
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
