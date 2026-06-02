import { Entity, Property } from '@mikro-orm/decorators/legacy';
import { BaseEntity } from '@vben/server';

@Entity({ tableName: 'system_dept' })
export class SystemDept extends BaseEntity {
  @Property({ length: 30 }) name!: string;
  @Property({ type: 'bigint', default: 0 }) parentId!: number;
  @Property({ type: 'int', default: 0 }) sort!: number;
  @Property({ length: 20, nullable: true }) leader?: string;
  @Property({ length: 11, nullable: true }) phone?: string;
  @Property({ length: 50, nullable: true }) email?: string;
  @Property({ type: 'tinyint', default: 0 }) status!: number;
}
