import { Public } from '@vben-core/server-core';

import { Controller, Get, SetMetadata } from '@nestjs/common';

import { MetricsService } from './metrics.service';

const SKIP_ACCESS_LOG_KEY = 'skipAccessLog';
const SkipAccessLog = () => SetMetadata(SKIP_ACCESS_LOG_KEY, true);

@Controller('metrics')
@Public()
export class MetricsController {
  constructor(private readonly metricsService: MetricsService) {}

  /**
   * Quick health overview with CPU/Memory/Disk thresholds.
   * Returns status: ok (<70%), warning (70-90%), critical (>90%).
   */
  @Get('health-summary')
  @SkipAccessLog()
  async getHealthSummary() {
    return this.metricsService.getHealthSummary();
  }

  /**
   * Returns full system metrics JSON.
   * Includes CPU, memory, disk, process, network, database, and Redis info.
   */
  @Get('system')
  @SkipAccessLog()
  async getSystemMetrics() {
    return this.metricsService.getSystemMetrics();
  }
}
