import { BaseEntity, Entity, Property } from '@vben/server';

@Entity({ tableName: 'system_login_log' })
export class SystemLoginLog extends BaseEntity {
  @Property({ length: 50, nullable: true }) browser?: string;
  @Property({ length: 50, nullable: true }) ipaddr?: string;
  @Property({ length: 255, nullable: true }) loginLocation?: string;
  @Property({ type: 'datetime', nullable: true }) loginTime?: Date;
  @Property({ length: 255, nullable: true }) msg?: string;
  @Property({ length: 50, nullable: true }) os?: string;
  @Property({ type: 'tinyint', default: 0 }) status!: number;
  @Property({ length: 50, nullable: true }) username?: string;
}
