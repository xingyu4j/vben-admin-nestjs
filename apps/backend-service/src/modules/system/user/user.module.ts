import { Module } from '@nestjs/common';

import { SystemUserController } from './user.controller.js';
import { SystemUserService } from './user.service.js';

@Module({
  controllers: [SystemUserController],
  providers: [SystemUserService],
})
export class SystemUserModule {}
