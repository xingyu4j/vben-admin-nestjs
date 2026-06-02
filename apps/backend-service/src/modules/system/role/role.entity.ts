import { Entity, Property } from '@mikro-orm/decorators/legacy';
import { BaseEntity } from '@vben/server';

@Entity({ tableName: 'system_role' })
export class SystemRole extends BaseEntity {
  @Property({ length: 30 }) name!: string;
  @Property({ length: 100 }) code!: string;
  @Property({ type: 'int', default: 0 }) sort!: number;
  @Property({ type: 'tinyint', default: 1 }) dataScope!: number;
  @Property({ type: 'tinyint', default: 0 }) status!: number;
  @Property({ length: 500, nullable: true }) remark?: string;
}
