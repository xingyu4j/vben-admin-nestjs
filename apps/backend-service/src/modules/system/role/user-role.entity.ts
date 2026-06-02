import { Entity, PrimaryKey, Property } from '@mikro-orm/decorators/legacy';

@Entity({ tableName: 'system_user_role' })
export class SystemUserRole {
  @PrimaryKey({ type: 'bigint', autoincrement: true }) id!: number;
  @Property({ type: 'bigint' }) userId!: number;
  @Property({ type: 'bigint' }) roleId!: number;
}
