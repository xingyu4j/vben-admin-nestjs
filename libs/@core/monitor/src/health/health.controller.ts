import type Redis from 'ioredis';

import { Public } from '@vben-core/server-core';
import { MikroORM } from '@vben-core/server-database';

import { Controller, Get, Inject, Logger, SetMetadata } from '@nestjs/common';

const SKIP_ACCESS_LOG_KEY = 'skipAccessLog';
const SkipAccessLog = () => SetMetadata(SKIP_ACCESS_LOG_KEY, true);

@Controller('health')
@Public()
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(
    private readonly orm: MikroORM,
    @Inject('REDIS_CLIENT')
    private readonly redis: Redis,
  ) {}

  /**
   * Basic health check — returns ok with current timestamp.
   */
  @Get()
  @SkipAccessLog()
  check() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Liveness probe — always returns ok if the process is running.
   * Used by Kubernetes to know when to restart the pod.
   */
  @Get('live')
  @SkipAccessLog()
  liveness() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Readiness probe — checks database and Redis connectivity.
   * Used by Kubernetes to know when the pod is ready to accept traffic.
   * Times out after 3 seconds if checks are slow.
   */
  @Get('ready')
  @SkipAccessLog()
  async readiness() {
    const details: { database: 'down' | 'up'; redis: 'down' | 'up' } = {
      database: 'down',
      redis: 'down',
    };
    let overallStatus: 'error' | 'ok' = 'ok';

    // Check database connectivity with timeout
    try {
      const dbCheck = this.orm.isConnected();
      const timeout = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Database check timeout')), 3000),
      );
      const isConnected = await Promise.race([dbCheck, timeout]);
      details.database = isConnected ? 'up' : 'down';
    } catch (error) {
      this.logger.warn('Database readiness check failed', error);
      details.database = 'down';
    }

    // Check Redis connectivity with timeout
    try {
      const redisCheck = this.redis.ping();
      const timeout = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Redis check timeout')), 3000),
      );
      const result = await Promise.race([redisCheck, timeout]);
      details.redis = result === 'PONG' ? 'up' : 'down';
    } catch (error) {
      this.logger.warn('Redis readiness check failed', error);
      details.redis = 'down';
    }

    if (details.database === 'down' || details.redis === 'down') {
      overallStatus = 'error';
    }

    return {
      status: overallStatus,
      details,
      timestamp: new Date().toISOString(),
    };
  }
}
