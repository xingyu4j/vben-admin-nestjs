import { Module } from '@nestjs/common';

import { SystemDictController } from './dict.controller';
import { SystemDictService } from './dict.service';

@Module({
  controllers: [SystemDictController],
  providers: [SystemDictService],
})
export class SystemDictModule {}
