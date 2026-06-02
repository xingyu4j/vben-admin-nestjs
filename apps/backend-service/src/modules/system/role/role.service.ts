import { Injectable, Logger } from '@nestjs/common';
import { EntityManager, FilterQuery } from '@mikro-orm/core';
import { PageResult, BusinessException, GlobalErrorCode } from '@vben/server';
import { SystemRole } from './role.entity.js';
import { SystemRoleMenu } from './role-menu.entity.js';
import { QueryRoleDTO, CreateRoleDTO, UpdateRoleDTO } from './dto/role.dto.js';

@Injectable()
export class SystemRoleService {
  private readonly logger = new Logger(SystemRoleService.name);

  constructor(private readonly em: EntityManager) {}

  async getPage(query: QueryRoleDTO): Promise<PageResult<SystemRole>> {
    const where: FilterQuery<SystemRole> = { deleted: false };

    if (query.name) {
      where.name = { $like: `%${query.name}%` };
    }
    if (query.code) {
      where.code = { $like: `%${query.code}%` };
    }
    if (query.status !== undefined) {
      where.status = query.status;
    }

    const [items, total] = await this.em.findAndCount(SystemRole, where, {
      orderBy: { sort: 'asc', id: 'asc' },
      limit: query.pageSize,
      offset: (query.pageNo - 1) * query.pageSize,
    });

    return new PageResult(items, total);
  }

  async getById(
    id: number,
  ): Promise<{ role: SystemRole; menuIds: number[] } | null> {
    const role = await this.em.findOne(SystemRole, { id, deleted: false });
    if (!role) return null;

    const roleMenus = await this.em.find(SystemRoleMenu, { roleId: id });
    const menuIds = roleMenus.map((rm) => rm.menuId);

    return { role, menuIds };
  }

  async create(dto: CreateRoleDTO): Promise<void> {
    const { menuIds, ...roleData } = dto;
    const role = this.em.create(SystemRole, roleData);
    this.em.persist(role);
    await this.em.flush();

    if (menuIds && menuIds.length > 0) {
      await this.saveRoleMenus(role.id, menuIds);
    }
  }

  async update(dto: UpdateRoleDTO): Promise<void> {
    const role = await this.em.findOne(SystemRole, {
      id: dto.id,
      deleted: false,
    });
    if (!role) {
      BusinessException.throw(GlobalErrorCode.SYSTEM_ROLE_NOT_EXISTS);
    }

    const { menuIds, ...roleData } = dto;
    this.em.assign(role, roleData);
    await this.em.flush();

    if (menuIds) {
      // Remove old relations
      const oldRoleMenus = await this.em.find(SystemRoleMenu, {
        roleId: dto.id,
      });
      this.em.remove(oldRoleMenus);
      await this.em.flush();

      // Add new relations
      if (menuIds.length > 0) {
        await this.saveRoleMenus(dto.id, menuIds);
      }
    }
  }

  async delete(id: number): Promise<void> {
    const role = await this.em.findOne(SystemRole, { id, deleted: false });
    if (!role) {
      BusinessException.throw(GlobalErrorCode.SYSTEM_ROLE_NOT_EXISTS);
    }
    role.deleted = true;
    await this.em.flush();

    // Remove role-menu relations
    const roleMenus = await this.em.find(SystemRoleMenu, { roleId: id });
    if (roleMenus.length > 0) {
      this.em.remove(roleMenus);
      await this.em.flush();
    }
  }

  async getSimpleList(): Promise<SystemRole[]> {
    return this.em.find(
      SystemRole,
      { status: 0, deleted: false },
      { orderBy: { sort: 'asc', id: 'asc' } },
    );
  }

  private async saveRoleMenus(
    roleId: number,
    menuIds: number[],
  ): Promise<void> {
    const roleMenus = menuIds.map((menuId) =>
      this.em.create(SystemRoleMenu, { roleId, menuId }),
    );
    this.em.persist(roleMenus);
    await this.em.flush();
  }
}
