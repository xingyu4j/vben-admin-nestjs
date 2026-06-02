import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { DatabaseType } from './database.interface.js';

/**
 * 数据库模块 — 支持 MySQL 和 PostgreSQL
 *
 * 通过环境变量 DB_TYPE 切换数据库类型：
 * - DB_TYPE=mysql（默认）
 * - DB_TYPE=postgresql
 *
 * MikroORM 会根据 type 自动选择对应的驱动：
 * - mysql → @mikro-orm/mysql
 * - postgresql → @mikro-orm/postgresql
 */
@Global()
@Module({
  imports: [
    MikroOrmModule.forRootAsync({
      useFactory: (config: ConfigService) => {
        const dbType = config.get<DatabaseType>('DB_TYPE', 'mysql');

        // 基础配置（两种数据库通用）
        const baseConfig = {
          host: config.get('DB_HOST', 'localhost'),
          user: config.get('DB_USER', 'root'),
          password: config.get('DB_PASS', ''),
          dbName: config.get('DB_NAME', 'vben_admin'),
          entities: ['dist/**/*.entity.js'],
          entitiesTs: ['src/**/*.entity.ts'],
          debug: config.get('DB_DEBUG', 'false') === 'true',
          autoLoadEntities: true,
        };

        // 数据库特定配置
        if (dbType === 'postgresql') {
          return {
            ...baseConfig,
            type: 'postgresql' as const,
            port: config.get<number>('DB_PORT', 5432),
            timezone: config.get('DB_TIMEZONE', '+08:00'),
          };
        }

        // MySQL（默认）
        return {
          ...baseConfig,
          type: 'mysql' as const,
          port: config.get<number>('DB_PORT', 3306),
          timezone: config.get('DB_TIMEZONE', '+08:00'),
          charset: config.get('DB_CHARSET', 'utf8mb4'),
        };
      },
      inject: [ConfigService],
    }),
  ],
})
export class DatabaseModule {}
