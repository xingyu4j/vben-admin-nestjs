import { Entity, PrimaryKey, Property } from '@vben/server';

@Entity({ tableName: 'system_role_menu' })
export class SystemRoleMenu {
  @PrimaryKey({ type: 'bigint', autoincrement: true }) id!: number;
  @Property({ type: 'bigint' }) menuId!: number;
  @Property({ type: 'bigint' }) roleId!: number;
}
