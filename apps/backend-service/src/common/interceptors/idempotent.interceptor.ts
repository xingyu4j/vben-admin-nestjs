/**
 * Idempotent interceptor — checks Redis for duplicate submission keys.
 *
 * When a handler is decorated with @Idempotent, this interceptor:
 * 1. Builds a unique key from the request context
 * 2. Checks if the key exists in Redis
 * 3. If exists → throws BusinessException (duplicate submission)
 * 4. If not exists → sets the key with TTL, then executes the handler
 *
 * The key is kept in Redis (not deleted) after successful execution,
 * so subsequent identical requests within the timeout window are rejected.
 */

import type { Redis } from 'ioredis';
import type { Observable } from 'rxjs';

import type { IdempotentOptions } from '../decorators/idempotent.decorator';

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

import { IDEMPOTENT_KEY } from '../decorators/idempotent.decorator';

@Injectable()
export class IdempotentInterceptor implements NestInterceptor {
  private readonly logger = new Logger(IdempotentInterceptor.name);

  constructor(
    private readonly reflector: Reflector,
    @Inject('REDIS_CLIENT') private readonly redis: Redis,
  ) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const options = this.reflector.getAllAndOverride<IdempotentOptions>(
      IDEMPOTENT_KEY,
      [context.getHandler(), context.getClass()],
    );

    // No @Idempotent decorator — skip
    if (!options) return next.handle();

    const req = context.switchToHttp().getRequest();
    const key = this.buildKey(options.key ?? 'default', req);

    // Check if key exists in Redis
    const exists = await this.redis.exists(key);
    if (exists) {
      throw new BusinessException({
        code: -1,
        msg: options.message ?? '请勿重复提交',
      });
    }

    // Set key with TTL (in seconds)
    await this.redis.setex(key, options.timeout ?? 10, '1');

    return next.handle();
  }

  /**
   * Build the idempotent key by replacing placeholders with request values.
   */
  private buildKey(template: string, req: any): string {
    const method = req.method || '';
    const url = req.originalUrl || req.url || '';
    const userId = req.user?.id ?? 'anonymous';

    return `idempotent:${template
      .replace('{method}', method)
      .replace('{url}', url)
      .replace('{userId}', String(userId))}`;
  }
}
