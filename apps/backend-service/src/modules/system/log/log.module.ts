import { Module } from '@nestjs/common';

import { SystemLogController } from './log.controller.js';
import { SystemLogService } from './log.service.js';

@Module({
  controllers: [SystemLogController],
  providers: [SystemLogService],
})
export class SystemLogModule {}
