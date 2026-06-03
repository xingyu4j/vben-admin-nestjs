/**
 * Data Scope Guard — enriches request.user with data permission scope info.
 *
 * Runs AFTER JwtAuthGuard. Reads the user's roles from the database and
 * determines the most permissive data scope (lowest number).
 *
 * Super admin (id=1) always gets scope=1 (all data).
 *
 * Injected into request.user:
 *   request.user.dataScope = { scope, deptId, deptIds, userId }
 */

import type { DataScope } from '../utils/data-scope.util.js';

import { MikroORM } from '@vben/server';

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { SystemDept } from '../../modules/system/dept/dept.entity.js';
import { SystemRole } from '../../modules/system/role/role.entity.js';
import { SystemUserRole } from '../../modules/system/role/user-role.entity.js';
import { SystemUser } from '../../modules/system/user/user.entity.js';

@Injectable()
export class DataScopeGuard implements CanActivate {
  private readonly logger = new Logger(DataScopeGuard.name);

  constructor(
    private readonly reflector: Reflector,
    private readonly orm: MikroORM,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // No user means JwtAuthGuard hasn't run or request is public
    if (!user?.id) {
      return true;
    }

    try {
      const dataScope = await this.resolveDataScope(user.id);
      // Attach to request.user so controllers/services can access it
      request.user.dataScope = dataScope;
    } catch (error) {
      this.logger.error('Failed to resolve data scope', error);
      // Don't block the request — degrade gracefully with no-scope (all data)
      request.user.dataScope = {
        deptId: 0,
        deptIds: [],
        scope: 1,
        userId: user.id,
      } satisfies DataScope;
    }

    return true;
  }

  /**
   * Get all child department IDs for a given department (recursive).
   * Loads all departments into memory once and traverses the tree.
   */
  private async getChildDeptIds(
    em: ReturnType<MikroORM['em']['fork']>,
    deptId: number,
  ): Promise<number[]> {
    const allDepts = await em.find(
      SystemDept,
      { deleted: false },
      { fields: ['id', 'parentId'] },
    );

    // Build a children map: parentId → [childId, ...]
    const childrenMap = new Map<number, number[]>();
    for (const dept of allDepts) {
      const parentId = dept.parentId ?? 0;
      if (!childrenMap.has(parentId)) {
        childrenMap.set(parentId, []);
      }
      childrenMap.get(parentId)?.push(dept.id);
    }

    // BFS to collect all descendants
    const result: number[] = [];
    const queue = childrenMap.get(deptId) ?? [];
    while (queue.length > 0) {
      const current = queue.shift();
      if (current === undefined) break;
      result.push(current);
      const children = childrenMap.get(current);
      if (children) {
        queue.push(...children);
      }
    }

    return result;
  }

  /**
   * Resolve the data scope for a given user.
   * If the user has multiple roles, the most permissive scope (lowest number) wins.
   */
  private async resolveDataScope(userId: number): Promise<DataScope> {
    const em = this.orm.em.fork();

    // Super admin → all data
    if (userId === 1) {
      return {
        deptId: 0,
        deptIds: [],
        scope: 1,
        userId,
      } satisfies DataScope;
    }

    // Fetch the user to get their deptId
    const user = await em.findOne(SystemUser, { id: userId, deleted: false });
    const userDeptId = user?.deptId ?? 0;

    // Fetch user's roles
    const userRoles = await em.find(SystemUserRole, { userId });
    if (userRoles.length === 0) {
      // No roles → only own data
      return {
        deptId: userDeptId,
        deptIds: [],
        scope: 5,
        userId,
      } satisfies DataScope;
    }

    const roleIds = userRoles.map((ur) => ur.roleId);
    const roles = await em.find(SystemRole, {
      id: { $in: roleIds },
      status: 0,
      deleted: false,
    });

    if (roles.length === 0) {
      return {
        deptId: userDeptId,
        deptIds: [],
        scope: 5,
        userId,
      } satisfies DataScope;
    }

    // Find the most permissive scope (lowest number)
    let minScope = 5;
    let customDeptIds: number[] = [];

    for (const role of roles) {
      if (role.dataScope < minScope) {
        minScope = role.dataScope;
      }
      // Collect custom dept IDs from roles with scope=2
      if (role.dataScope === 2 && role.dataScopeDeptIds?.length) {
        customDeptIds.push(...role.dataScopeDeptIds);
      }
    }

    // Deduplicate custom dept IDs
    if (customDeptIds.length > 0) {
      customDeptIds = [...new Set(customDeptIds)];
    }

    // For scope=4 (本部门及以下), resolve child department IDs
    let resolvedDeptIds: number[] = [];
    if (minScope === 4 && userDeptId > 0) {
      resolvedDeptIds = await this.getChildDeptIds(em, userDeptId);
      // Include the user's own dept
      if (!resolvedDeptIds.includes(userDeptId)) {
        resolvedDeptIds.push(userDeptId);
      }
    }

    return {
      deptId: userDeptId,
      deptIds: minScope === 2 ? customDeptIds : resolvedDeptIds,
      scope: minScope,
      userId,
    } satisfies DataScope;
  }
}
