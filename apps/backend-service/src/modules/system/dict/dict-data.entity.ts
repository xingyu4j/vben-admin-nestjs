import { BaseEntity, Entity, Property } from '@vben/server';

@Entity({ tableName: 'system_dict_data' })
export class SystemDictData extends BaseEntity {
  @Property({ length: 100, nullable: true }) cssClass?: string;
  @Property({ length: 100 }) dictType!: string;
  @Property({ length: 100 }) label!: string;
  @Property({ length: 100, nullable: true }) listClass?: string;
  @Property({ length: 500, nullable: true }) remark?: string;
  @Property({ type: 'int', default: 0 }) sort!: number;
  @Property({ type: 'tinyint', default: 0 }) status!: number;
  @Property({ length: 100 }) value!: string;
}
