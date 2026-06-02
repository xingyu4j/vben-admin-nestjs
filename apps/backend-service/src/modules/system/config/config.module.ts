import { Module } from '@nestjs/common';

import { SystemConfigController } from './config.controller.js';
import { SystemConfigService } from './config.service.js';

@Module({
  controllers: [SystemConfigController],
  providers: [SystemConfigService],
})
export class SystemConfigModule {}
