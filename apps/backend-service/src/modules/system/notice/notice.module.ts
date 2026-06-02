import { Module } from '@nestjs/common';

import { SystemNoticeController } from './notice.controller.js';
import { SystemNoticeService } from './notice.service.js';

@Module({
  controllers: [SystemNoticeController],
  providers: [SystemNoticeService],
})
export class SystemNoticeModule {}
