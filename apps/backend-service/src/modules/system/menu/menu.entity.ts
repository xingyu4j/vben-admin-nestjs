import { Entity, Property } from '@mikro-orm/decorators/legacy';
import { BaseEntity } from '@vben/server';

@Entity({ tableName: 'system_menu' })
export class SystemMenu extends BaseEntity {
  @Property({ length: 50 }) name!: string;
  @Property({ length: 100, nullable: true }) permission?: string;
  @Property({ type: 'tinyint' }) type!: number;
  @Property({ type: 'int', default: 0 }) sort!: number;
  @Property({ type: 'bigint', default: 0 }) parentId!: number;
  @Property({ length: 200, default: '' }) path!: string;
  @Property({ length: 100, nullable: true }) icon?: string;
  @Property({ length: 255, nullable: true }) component?: string;
  @Property({ type: 'tinyint', default: 0 }) status!: number;
  @Property({ type: 'tinyint', default: 1 }) visible!: number;
  @Property({ type: 'tinyint', nullable: true }) keepAlive?: number;
  @Property({ type: 'int', nullable: true }) menuType?: number;
}
