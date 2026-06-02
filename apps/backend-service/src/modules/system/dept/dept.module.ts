import { Module } from '@nestjs/common';

import { SystemDeptController } from './dept.controller.js';
import { SystemDeptService } from './dept.service.js';

@Module({
  controllers: [SystemDeptController],
  providers: [SystemDeptService],
})
export class SystemDeptModule {}
