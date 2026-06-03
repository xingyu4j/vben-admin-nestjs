import type Redis from 'ioredis';

import { MikroORM } from '@vben-core/server-database';

import { Inject, Injectable, Logger } from '@nestjs/common';
import * as si from 'systeminformation';

interface CachedMetrics {
  data: SystemMetrics;
  timestamp: number;
}

interface CpuMetrics {
  cores: number;
  currentLoad: number;
  model: string;
}

interface MemoryMetrics {
  free: number;
  total: number;
  usagePercent: number;
  used: number;
}

interface DiskMetrics {
  free: number;
  total: number;
  usagePercent: number;
  used: number;
}

interface ProcessMetrics {
  cpuUsage: NodeJS.CpuUsage;
  memoryUsage: NodeJS.MemoryUsage;
  pid: number;
  uptime: number;
}

interface NetworkMetrics {
  bytesReceived: number;
  bytesTransmitted: number;
}

interface DatabaseMetrics {
  status: 'down' | 'up';
}

interface RedisMetrics {
  memoryUsage: null | string;
  status: 'down' | 'up';
}

export interface SystemMetrics {
  cpu: CpuMetrics;
  database: DatabaseMetrics;
  disk: DiskMetrics;
  memory: MemoryMetrics;
  network: NetworkMetrics;
  process: ProcessMetrics;
  redis: RedisMetrics;
  timestamp: string;
}

export interface HealthSummary {
  cpu: { status: 'critical' | 'ok' | 'warning'; usagePercent: number };
  disk: { status: 'critical' | 'ok' | 'warning'; usagePercent: number };
  memory: { status: 'critical' | 'ok' | 'warning'; usagePercent: number };
  overall: 'critical' | 'ok' | 'warning';
  timestamp: string;
}

@Injectable()
export class MetricsService {
  private readonly CACHE_TTL = 5000; // 5 seconds
  private cachedMetrics: CachedMetrics | null = null;
  private readonly logger = new Logger(MetricsService.name);

  constructor(
    private readonly orm: MikroORM,
    @Inject('REDIS_CLIENT')
    private readonly redis: Redis,
  ) {}

  /**
   * Get a quick health summary with thresholds.
   * - ok: < 70%
   * - warning: 70-90%
   * - critical: > 90%
   */
  async getHealthSummary(): Promise<HealthSummary> {
    const metrics = await this.getSystemMetrics();

    const getStatus = (percent: number): 'critical' | 'ok' | 'warning' => {
      if (percent > 90) return 'critical';
      if (percent > 70) return 'warning';
      return 'ok';
    };

    const cpuStatus = getStatus(metrics.cpu.currentLoad);
    const memoryStatus = getStatus(metrics.memory.usagePercent);
    const diskStatus = getStatus(metrics.disk.usagePercent);

    // Overall status is the worst of all
    const statusPriority = { ok: 0, warning: 1, critical: 2 };
    const worstStatus = (a: string, b: string) =>
      statusPriority[a as keyof typeof statusPriority] >=
      statusPriority[b as keyof typeof statusPriority]
        ? a
        : b;
    const overall = worstStatus(
      worstStatus(cpuStatus, memoryStatus),
      diskStatus,
    ) as 'critical' | 'ok' | 'warning';

    return {
      cpu: {
        usagePercent: metrics.cpu.currentLoad,
        status: cpuStatus,
      },
      memory: {
        usagePercent: metrics.memory.usagePercent,
        status: memoryStatus,
      },
      disk: {
        usagePercent: metrics.disk.usagePercent,
        status: diskStatus,
      },
      overall,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Collect all system metrics with 5-second caching.
   */
  async getSystemMetrics(): Promise<SystemMetrics> {
    const now = Date.now();

    // Return cached metrics if still valid
    if (
      this.cachedMetrics &&
      now - this.cachedMetrics.timestamp < this.CACHE_TTL
    ) {
      return this.cachedMetrics.data;
    }

    try {
      // Collect all metrics in parallel
      const [cpuLoad, mem, fsSize, networkStats] = await Promise.all([
        si.currentLoad(),
        si.mem(),
        si.fsSize(),
        si.networkStats(),
      ]);

      // Get CPU info
      const cpuInfo = await si.cpu();

      // Calculate memory usage
      const memUsed = mem.used;
      const memTotal = mem.total;
      const memFree = mem.free;
      const memUsagePercent = (memUsed / memTotal) * 100;

      // Calculate disk usage (use first filesystem)
      const primaryDisk = fsSize[0] || { size: 0, used: 0, available: 0 };
      const diskTotal = primaryDisk.size;
      const diskUsed = primaryDisk.used;
      const diskFree = primaryDisk.available;
      const diskUsagePercent = diskTotal > 0 ? (diskUsed / diskTotal) * 100 : 0;

      // Network stats (aggregate all interfaces)
      const networkBytesReceived = networkStats.reduce(
        (sum, iface) => sum + iface.rx_bytes,
        0,
      );
      const networkBytesTransmitted = networkStats.reduce(
        (sum, iface) => sum + iface.tx_bytes,
        0,
      );

      // Check database status
      let dbStatus: 'down' | 'up' = 'down';
      try {
        dbStatus = (await this.orm.isConnected()) ? 'up' : 'down';
      } catch (error) {
        this.logger.warn('Database status check failed', error);
      }

      // Check Redis status and memory
      let redisStatus: 'down' | 'up' = 'down';
      let redisMemory: null | string = null;
      try {
        const pong = await this.redis.ping();
        redisStatus = pong === 'PONG' ? 'up' : 'down';
        if (redisStatus === 'up') {
          const info = await this.redis.info('memory');
          const usedMemoryMatch = info.match(/used_memory_human:(\S+)/);
          redisMemory = usedMemoryMatch ? usedMemoryMatch[1] : null;
        }
      } catch (error) {
        this.logger.warn('Redis status check failed', error);
      }

      const metrics: SystemMetrics = {
        cpu: {
          currentLoad: Math.round(cpuLoad.currentLoad * 100) / 100,
          cores: cpuInfo.cores,
          model: cpuInfo.brand,
        },
        memory: {
          total: memTotal,
          used: memUsed,
          free: memFree,
          usagePercent: Math.round(memUsagePercent * 100) / 100,
        },
        disk: {
          total: diskTotal,
          used: diskUsed,
          free: diskFree,
          usagePercent: Math.round(diskUsagePercent * 100) / 100,
        },
        process: {
          pid: process.pid,
          uptime: process.uptime(),
          memoryUsage: process.memoryUsage(),
          cpuUsage: process.cpuUsage(),
        },
        network: {
          bytesReceived: networkBytesReceived,
          bytesTransmitted: networkBytesTransmitted,
        },
        database: {
          status: dbStatus,
        },
        redis: {
          status: redisStatus,
          memoryUsage: redisMemory,
        },
        timestamp: new Date().toISOString(),
      };

      // Cache the metrics
      this.cachedMetrics = {
        data: metrics,
        timestamp: now,
      };

      return metrics;
    } catch (error) {
      this.logger.error('Failed to collect system metrics', error);
      throw error;
    }
  }
}
