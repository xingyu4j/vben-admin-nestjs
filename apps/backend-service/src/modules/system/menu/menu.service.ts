import {
  BusinessException,
  EntityManager,
  GlobalErrorCode,
} from '@vben/server';

import { Injectable, Logger } from '@nestjs/common';

import { SystemRoleMenu } from '../role/role-menu.entity';
import { SystemUserRole } from '../role/user-role.entity';
import { CreateMenuDTO, UpdateMenuDTO } from './dto/menu.dto';
import { SystemMenu } from './menu.entity';

/** Vben 前端路由格式（RouteRecordStringComponent） */
interface MenuRoute {
  children?: MenuRoute[];
  component?: string;
  meta: {
    hideInMenu?: boolean;
    icon?: string;
    keepAlive?: boolean;
    order?: number;
    title?: string;
  };
  name: string;
  path: string;
  redirect?: string;
}

@Injectable()
export class SystemMenuService {
  private readonly logger = new Logger(SystemMenuService.name);

  constructor(private readonly em: EntityManager) {}

  async create(dto: CreateMenuDTO): Promise<void> {
    const menu = this.em.create(SystemMenu, dto);
    this.em.persist(menu);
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

  async getById(id: number): Promise<null | SystemMenu> {
    return this.em.findOne(SystemMenu, { id, deleted: false });
  }

  async getList(): Promise<SystemMenu[]> {
    const menus = await this.em.find(
      SystemMenu,
      { status: 0, deleted: false },
      { orderBy: { sort: 'asc', id: 'asc' } },
    );
    return this.buildTree(menus);
  }

  async getMenuTreeForUser(userId: number): Promise<MenuRoute[]> {
    // Super admin gets all menus
    if (userId === 1) {
      const menus = await this.em.find(
        SystemMenu,
        { status: 0, deleted: false },
        { orderBy: { sort: 'asc', id: 'asc' } },
      );
      return this.buildRouteTree(menus.filter((m) => m.type !== 2));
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
    return this.buildRouteTree(menus.filter((m) => m.type !== 2));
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

  /**
   * 将数据库菜单转换为 Vben 前端路由树（RouteRecordStringComponent）
   * - 顶级目录（parentId=0）的组件设为 BasicLayout
   * - meta 聚合 title/icon/order/keepAlive/hideInMenu
   */
  private buildRouteTree(menus: SystemMenu[]): MenuRoute[] {
    const toRoute = (menu: SystemMenu): MenuRoute => ({
      name: menu.name,
      path: menu.path,
      component:
        menu.parentId === 0 && menu.type === 0
          ? 'BasicLayout'
          : (menu.component ?? undefined),
      meta: {
        title: menu.title ?? menu.name,
        icon: menu.icon ?? undefined,
        order: menu.sort,
        keepAlive: menu.keepAlive === 1,
        hideInMenu: menu.visible === 0,
      },
      children: [],
    });

    const map = new Map<number, MenuRoute>();
    const roots: MenuRoute[] = [];

    for (const menu of menus) {
      map.set(menu.id, toRoute(menu));
    }

    for (const menu of menus) {
      const node = map.get(menu.id);
      const parent = menu.parentId === 0 ? undefined : map.get(menu.parentId);
      if (parent) {
        parent.children.push(node);
      } else {
        roots.push(node);
      }
    }

    // 清理空 children，避免前端把目录误判为可跳转叶子
    const prune = (nodes: MenuRoute[]) => {
      for (const n of nodes) {
        if (n.children && n.children.length > 0) {
          prune(n.children);
        } else {
          delete n.children;
        }
      }
    };
    prune(roots);

    return roots;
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
      const node = map.get(menu.id);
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
