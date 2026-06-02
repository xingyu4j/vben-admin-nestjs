import { Global, Module } from '@nestjs/common';
import { DatabaseModule } from '@vben-core/server-database';
import { RedisModule } from '@vben-core/server-redis';
import { AuthModule } from '@vben-core/server-auth';
import { StorageModule } from '@vben-core/server-storage';

@Global()
@Module({
  imports: [DatabaseModule, RedisModule, AuthModule, StorageModule],
  exports: [DatabaseModule, RedisModule, AuthModule, StorageModule],
})
export class ServerModule {}
