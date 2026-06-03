import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

import { CacheManagerService } from './cache-manager.service.js';

@Global()
@Module({
  providers: [
    {
      provide: 'REDIS_CLIENT',
      useFactory: (config: ConfigService) =>
        new Redis({
          host: config.get('REDIS_HOST', 'localhost'),
          port: config.get<number>('REDIS_PORT', 6379),
          password: config.get('REDIS_PASSWORD', ''),
          db: config.get<number>('REDIS_DB', 0),
        }),
      inject: [ConfigService],
    },
    CacheManagerService,
  ],
  exports: ['REDIS_CLIENT', CacheManagerService],
})
export class RedisModule {}
