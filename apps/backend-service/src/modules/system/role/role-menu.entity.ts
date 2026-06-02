import { Entity, PrimaryKey, Property } from '@mikro-orm/decorators/legacy';

@Entity({ tableName: 'system_role_menu' })
export class SystemRoleMenu {
  @PrimaryKey({ type: 'bigint', autoincrement: true }) id!: number;
  @Property({ type: 'bigint' }) roleId!: number;
  @Property({ type: 'bigint' }) menuId!: number;
}
