import { Entity, PrimaryKey, Property } from '@vben/server';

@Entity({ tableName: 'system_user_role' })
export class SystemUserRole {
  @PrimaryKey({ type: 'bigint', autoincrement: true }) id!: number;
  @Property({ type: 'bigint' }) roleId!: number;
  @Property({ type: 'bigint' }) userId!: number;
}
