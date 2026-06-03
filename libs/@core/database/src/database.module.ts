import { ReflectMetadataProvider } from '@mikro-orm/decorators/legacy';
import { MySqlDriver } from '@mikro-orm/mysql';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';
import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { DatabaseType } from './database.interface';

/**
 * 注册阶段的驱动提示（同步求值）。
 *
 * @mikro-orm/nestjs 在 forRootAsync 时需要同步确定驱动类，以便为驱动专属
 * EntityManager（如 SqlEntityManager）注册 DI token（见 mikro-orm/nestjs#204）。
 * 顶层未提供 driver 时，它会"无参裸调 useFactory"去探测驱动——而本项目工厂依赖
 * 注入的 ConfigService，裸调即 config 为 undefined 抛错，于是打印告警：
 *   "Support for driver specific imports ... requires an explicit `driver` option"。
 *
 * 这里从 process.env 同步解析（DB_TYPE 未加载时回落 mysql，与 .env 默认一致）。
 * 注意：此值仅作注册期提示；运行期真实驱动以下方 useFactory 返回的 driver 为准
 * （@mikro-orm/nestjs 会用工厂结果覆盖顶层 driver），故二者偶有不一致也无副作用。
 */
const DRIVER_HINT =
  (process.env.DB_TYPE as DatabaseType) === 'postgresql'
    ? PostgreSqlDriver
    : MySqlDriver;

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
      // 注册期驱动提示，消除 useFactory+inject 缺少 driver 的告警（见上方说明）
      driver: DRIVER_HINT,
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
