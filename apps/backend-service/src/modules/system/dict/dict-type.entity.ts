import { BaseEntity, Entity, Property } from '@vben/server';

@Entity({ tableName: 'system_dict_type' })
export class SystemDictType extends BaseEntity {
  @Property({ length: 100 }) name!: string;
  @Property({ length: 500, nullable: true }) remark?: string;
  @Property({ type: 'tinyint', default: 0 }) status!: number;
  @Property({ length: 100 }) type!: string;
}
