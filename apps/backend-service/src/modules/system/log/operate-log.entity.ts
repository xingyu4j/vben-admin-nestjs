import { BaseEntity, Entity, Property } from '@vben/server';

@Entity({ tableName: 'system_operate_log' })
export class SystemOperateLog extends BaseEntity {
  @Property({ type: 'tinyint', default: 0 }) businessType!: number;
  @Property({ type: 'text', nullable: true }) errorMsg?: string;
  @Property({ type: 'text', nullable: true }) jsonResult?: string;
  @Property({ length: 200, nullable: true }) method?: string;
  @Property({ length: 50, nullable: true }) operIp?: string;
  @Property({ length: 50, nullable: true }) operName?: string;
  @Property({ type: 'text', nullable: true }) operParam?: string;
  @Property({ type: 'datetime', nullable: true }) operTime?: Date;
  @Property({ length: 255, nullable: true }) operUrl?: string;
  @Property({ length: 10, nullable: true }) requestMethod?: string;
  @Property({ type: 'tinyint', default: 0 }) status!: number;
  @Property({ length: 50, nullable: true }) title?: string;
}
