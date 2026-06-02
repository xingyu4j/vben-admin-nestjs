import { MikroOrmModuleOptions } from '@mikro-orm/nestjs';

/** 支持的数据库类型 */
export type DatabaseType = 'mysql' | 'postgresql';

/** 数据库配置 */
export interface DatabaseConfig {
  type: DatabaseType;
  host: string;
  port: number;
  user: string;
  password: string;
  dbName: string;
  debug?: boolean;
  timezone?: string;
  charset?: string;
}
