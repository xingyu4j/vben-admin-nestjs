import { Entity, Property } from '@mikro-orm/decorators/legacy';
import { BaseEntity } from '@vben/server';

@Entity({ tableName: 'system_user' })
export class SystemUser extends BaseEntity {
  @Property({ length: 30 }) username!: string;
  @Property({ length: 100 }) password!: string;
  @Property({ length: 30 }) nickname!: string;
  @Property({ length: 500, nullable: true }) remark?: string;
  @Property({ type: 'bigint', nullable: true }) deptId?: number;
  @Property({ length: 50, default: '' }) email!: string;
  @Property({ length: 11, default: '' }) mobile!: string;
  @Property({ type: 'tinyint', default: 0 }) sex!: number;
  @Property({ length: 512, default: '' }) avatar!: string;
  @Property({ type: 'tinyint', default: 0 }) status!: number;
  @Property({ type: 'bigint', default: 0 }) tenantId!: number;
}
