import { Module } from '@nestjs/common';

import { SystemDictController } from './dict.controller.js';
import { SystemDictService } from './dict.service.js';

@Module({
  controllers: [SystemDictController],
  providers: [SystemDictService],
})
export class SystemDictModule {}
