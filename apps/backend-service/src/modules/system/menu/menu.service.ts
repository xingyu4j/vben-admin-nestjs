import { Injectable, Logger } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { BusinessException, GlobalErrorCode } from '@vben/server';
import { SystemMenu } from './menu.entity.js';
import { SystemUserRole } from '../role/user-role.entity.js';
import { SystemRoleMenu } from '../role/role-menu.entity.js';
import { CreateMenuDTO, UpdateMenuDTO } from './dto/menu.dto.js';

@Injectable()
export class SystemMenuService {
  private readonly logger = new Logger(SystemMenuService.name);

  constructor(private readonly em: EntityManager) {}

  async getList(): Promise<SystemMenu[]> {
    const menus = await this.em.find(
      SystemMenu,
      { status: 0, deleted: false },
      { orderBy: { sort: 'asc', id: 'asc' } },
    );
    return this.buildTree(menus);
  }

  async getMenuTreeForUser(userId: number): Promise<SystemMenu[]> {
    // Super admin gets all menus
    if (userId === 1) {
      const menus = await this.em.find(
        SystemMenu,
        { status: 0, deleted: false },
        { orderBy: { sort: 'asc', id: 'asc' } },
      );
      return this.buildTree(menus.filter((m) => m.type !== 2));
    }

    // Get user's roles
    const userRoles = await this.em.find(SystemUserRole, { userId });
    if (userRoles.length === 0) return [];

    const roleIds = userRoles.map((ur) => ur.roleId);
    const roleMenus = await this.em.find(SystemRoleMenu, {
      roleId: { $in: roleIds },
    });
    if (roleMenus.length === 0) return [];

    const menuIds = [...new Set(roleMenus.map((rm) => rm.menuId))];
    const menus = await this.em.find(
      SystemMenu,
      {
        id: { $in: menuIds },
        status: 0,
        deleted: false,
      },
      { orderBy: { sort: 'asc', id: 'asc' } },
    );

    // Only return directories and menus (not buttons)
    return this.buildTree(menus.filter((m) => m.type !== 2));
  }

  async getById(id: number): Promise<SystemMenu | null> {
    return this.em.findOne(SystemMenu, { id, deleted: false });
  }

  async create(dto: CreateMenuDTO): Promise<void> {
    const menu = this.em.create(SystemMenu, dto);
    this.em.persist(menu);
    await this.em.flush();
  }

  async update(dto: UpdateMenuDTO): Promise<void> {
    const menu = await this.em.findOne(SystemMenu, {
      id: dto.id,
      deleted: false,
    });
    if (!menu) {
      BusinessException.throw(GlobalErrorCode.BAD_REQUEST);
    }
    this.em.assign(menu, dto);
    await this.em.flush();
  }

  async delete(id: number): Promise<void> {
    const menu = await this.em.findOne(SystemMenu, { id, deleted: false });
    if (!menu) {
      BusinessException.throw(GlobalErrorCode.BAD_REQUEST);
    }
    menu.deleted = true;
    await this.em.flush();
  }

  async isNameExists(name: string, excludeId?: number): Promise<boolean> {
    const where: any = { name, deleted: false };
    if (excludeId) {
      where.id = { $ne: excludeId };
    }
    const count = await this.em.count(SystemMenu, where);
    return count > 0;
  }

  async isPathExists(path: string, excludeId?: number): Promise<boolean> {
    const where: any = { path, deleted: false };
    if (excludeId) {
      where.id = { $ne: excludeId };
    }
    const count = await this.em.count(SystemMenu, where);
    return count > 0;
  }

  private buildTree(menus: SystemMenu[]): SystemMenu[] {
    const map = new Map<number, SystemMenu & { children: SystemMenu[] }>();
    const roots: (SystemMenu & { children: SystemMenu[] })[] = [];

    // Initialize all nodes with children array
    for (const menu of menus) {
      map.set(menu.id, { ...menu, children: [] });
    }

    // Build tree
    for (const menu of menus) {
      const node = map.get(menu.id)!;
      if (menu.parentId === 0) {
        roots.push(node);
      } else {
        const parent = map.get(menu.parentId);
        if (parent) {
          parent.children.push(node);
        } else {
          roots.push(node);
        }
      }
    }

    return roots;
  }
}
