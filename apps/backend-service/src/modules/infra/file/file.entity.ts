import { BaseEntity, Entity, Property } from '@vben/server';

@Entity({ tableName: 'infra_file' })
export class InfraFile extends BaseEntity {
  @Property({ length: 100, nullable: true }) mimeType?: string;
  @Property({ length: 200 }) name!: string;
  @Property({ length: 512 }) path!: string;
  @Property({ type: 'bigint', nullable: true }) size?: number;
  @Property({ length: 512, nullable: true }) url?: string;
}
