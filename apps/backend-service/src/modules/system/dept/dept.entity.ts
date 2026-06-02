import { BaseEntity } from '@vben/server';
import { Entity, Property } from '@vben/server';

@Entity({ tableName: 'system_dept' })
export class SystemDept extends BaseEntity {
  @Property({ length: 50, nullable: true }) email?: string;
  @Property({ length: 20, nullable: true }) leader?: string;
  @Property({ length: 30 }) name!: string;
  @Property({ type: 'bigint', default: 0 }) parentId!: number;
  @Property({ length: 11, nullable: true }) phone?: string;
  @Property({ type: 'int', default: 0 }) sort!: number;
  @Property({ type: 'tinyint', default: 0 }) status!: number;
}
