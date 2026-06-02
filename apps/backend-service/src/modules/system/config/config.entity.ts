import { BaseEntity, Entity, Property } from '@vben/server';

@Entity({ tableName: 'system_config' })
export class SystemConfig extends BaseEntity {
  @Property({ length: 100 }) key!: string;
  @Property({ length: 100 }) name!: string;
  @Property({ length: 500, nullable: true }) remark?: string;
  @Property({ type: 'tinyint', default: 0 }) type!: number;
  @Property({ length: 500 }) value!: string;
}
