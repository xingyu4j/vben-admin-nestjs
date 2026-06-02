import { ReflectMetadataProvider } from '@mikro-orm/decorators/legacy';
import { MySqlDriver } from '@mikro-orm/mysql';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';
import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { DatabaseType } from './database.interface';

/**
 * 数据库模块 — 支持 MySQL 和 PostgreSQL
 *
 * 通过环境变量 DB_TYPE 切换数据库类型：
 * - DB_TYPE=mysql（默认）
 * - DB_TYPE=postgresql
 *
 * 根据 DB_TYPE 选择对应的驱动类（MikroORM v6+ 用 driver 替代已移除的 type）：
 * - mysql → MySqlDriver（@mikro-orm/mysql）
 * - postgresql → PostgreSqlDriver（@mikro-orm/postgresql）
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
          // MikroORM v7 默认 provider 强制显式 type；实体依赖类型反射，
          // 故显式启用 ReflectMetadataProvider（配合 main.ts 顶部的 reflect-metadata）
          metadataProvider: ReflectMetadataProvider,
          debug: config.get('DB_DEBUG', 'false') === 'true',
          autoLoadEntities: true,
        };

        // 数据库特定配置
        if (dbType === 'postgresql') {
          return {
            ...baseConfig,
            driver: PostgreSqlDriver,
            port: config.get<number>('DB_PORT', 5432),
            timezone: config.get('DB_TIMEZONE', '+08:00'),
          };
        }

        // MySQL（默认）
        return {
          ...baseConfig,
          driver: MySqlDriver,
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
