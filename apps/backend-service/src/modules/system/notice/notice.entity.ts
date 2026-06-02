import { BaseEntity, Entity, Property } from '@vben/server';

@Entity({ tableName: 'system_notice' })
export class SystemNotice extends BaseEntity {
  @Property({ type: 'text', nullable: true }) content?: string;
  @Property({ length: 255, nullable: true }) remark?: string;
  @Property({ type: 'tinyint', default: 0 }) status!: number;
  @Property({ length: 50 }) title!: string;
  @Property({ type: 'tinyint' }) type!: number;
}
