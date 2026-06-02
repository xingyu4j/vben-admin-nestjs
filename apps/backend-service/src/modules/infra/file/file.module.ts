import { Module } from '@nestjs/common';

import { InfraFileController } from './file.controller.js';
import { InfraFileService } from './file.service.js';

@Module({
  controllers: [InfraFileController],
  providers: [InfraFileService],
})
export class InfraFileModule {}
