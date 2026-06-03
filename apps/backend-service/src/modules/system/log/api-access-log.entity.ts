import { BaseEntity, Entity, Property } from '@vben/server';

@Entity({ tableName: 'api_access_log' })
export class ApiAccessLog extends BaseEntity {
  @Property({ length: 64, nullable: true }) applicationName?: string;
  @Property({ type: 'datetime', nullable: true }) beginTime?: Date;
  @Property({ length: 128, nullable: true }) browser?: string;
  @Property({ type: 'integer', nullable: true }) duration?: number;
  @Property({ type: 'datetime', nullable: true }) endTime?: Date;
  @Property({ type: 'text', nullable: true }) errorMsg?: string;
  @Property({ length: 128, nullable: true }) ip?: string;
  @Property({ length: 128, nullable: true }) os?: string;
  @Property({ type: 'text', nullable: true }) requestBody?: string;
  @Property({ length: 500, nullable: true }) requestMethod?: string;
  @Property({ length: 500, nullable: true }) requestUrl?: string;
  @Property({ type: 'text', nullable: true }) responseBody?: string;
  @Property({ type: 'integer', nullable: true }) statusCode?: number;
  @Property({ length: 500, nullable: true }) userAgent?: string;
  @Property({ type: 'bigint', nullable: true }) userId?: number;
  @Property({ length: 128, nullable: true }) userName?: string;
}
