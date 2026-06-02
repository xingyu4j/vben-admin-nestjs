import { Module } from '@nestjs/common';

import { SystemLogController } from './log.controller';
import { SystemLogService } from './log.service';

@Module({
  controllers: [SystemLogController],
  providers: [SystemLogService],
})
export class SystemLogModule {}
