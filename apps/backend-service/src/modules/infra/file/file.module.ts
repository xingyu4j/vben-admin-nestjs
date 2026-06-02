import { Module } from '@nestjs/common';

import { InfraFileController } from './file.controller';
import { InfraFileService } from './file.service';

@Module({
  controllers: [InfraFileController],
  providers: [InfraFileService],
})
export class InfraFileModule {}
