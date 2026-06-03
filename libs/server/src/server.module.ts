import { AuthModule } from '@vben-core/server-auth';
import { DatabaseModule } from '@vben-core/server-database';
import { MonitorModule } from '@vben-core/server-monitor';
import { RedisModule } from '@vben-core/server-redis';
import { StorageModule } from '@vben-core/server-storage';

import { Global, Module } from '@nestjs/common';

@Global()
@Module({
  imports: [
    DatabaseModule,
    RedisModule,
    AuthModule,
    StorageModule,
    MonitorModule,
  ],
  exports: [
    DatabaseModule,
    RedisModule,
    AuthModule,
    StorageModule,
    MonitorModule,
  ],
})
export class ServerModule {}
