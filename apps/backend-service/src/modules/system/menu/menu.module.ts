import { Module } from '@nestjs/common';

import { SystemMenuController } from './menu.controller.js';
import { SystemMenuService } from './menu.service.js';

@Module({
  controllers: [SystemMenuController],
  providers: [SystemMenuService],
})
export class SystemMenuModule {}
