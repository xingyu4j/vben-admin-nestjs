import { Module } from '@nestjs/common';

import { SystemRoleController } from './role.controller.js';
import { SystemRoleService } from './role.service.js';

@Module({
  controllers: [SystemRoleController],
  providers: [SystemRoleService],
})
export class SystemRoleModule {}
