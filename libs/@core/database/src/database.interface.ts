
/** 支持的数据库类型 */
export type DatabaseType = 'mysql' | 'postgresql';

/** 数据库配置 */
export interface DatabaseConfig {
  charset?: string;
  dbName: string;
  debug?: boolean;
  host: string;
  password: string;
  port: number;
  timezone?: string;
  type: DatabaseType;
  user: string;
}
