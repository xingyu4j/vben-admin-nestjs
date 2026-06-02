import { Injectable, Logger } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import { AuthService as BaseAuthService } from '@vben/server';
import { BusinessException, GlobalErrorCode } from '@vben/server';
import { SystemUser } from '../system/user/user.entity.js';
import { SystemUserRole } from '../system/role/user-role.entity.js';
import { SystemRoleMenu } from '../system/role/role-menu.entity.js';
import { SystemMenu } from '../system/menu/menu.entity.js';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly em: EntityManager,
    private readonly baseAuthService: BaseAuthService,
  ) {}

  async login(
    username: string,
    password: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const user = await this.em.findOne(SystemUser, {
      username,
      deleted: false,
    });
    if (!user) {
      BusinessException.throw(GlobalErrorCode.SYSTEM_USER_NOT_EXISTS);
    }

    if (user.status === 1) {
      BusinessException.throw(GlobalErrorCode.SYSTEM_USER_DISABLED);
    }

    const valid = await this.baseAuthService.comparePassword(
      password,
      user.password,
    );
    if (!valid) {
      BusinessException.throw(GlobalErrorCode.SYSTEM_USER_PASSWORD_ERROR);
    }

    const payload = { sub: user.id, tenantId: user.tenantId };
    const accessToken = this.baseAuthService.signAccessToken(payload);
    const refreshToken = this.baseAuthService.signRefreshToken(payload);

    this.logger.log(`User ${username} logged in`);
    return { accessToken, refreshToken };
  }

  async refresh(refreshToken: string): Promise<string> {
    const payload = await this.baseAuthService.verifyToken(refreshToken);
    return this.baseAuthService.signAccessToken({
      sub: payload.sub,
      tenantId: payload.tenantId,
    });
  }

  async getPermissionCodes(userId: number): Promise<string[]> {
    if (userId === 1) {
      return ['*:*:*'];
    }

    const userRoles = await this.em.find(SystemUserRole, { userId });
    if (userRoles.length === 0) return [];

    const roleIds = userRoles.map((ur: SystemUserRole) => ur.roleId);
    const roleMenus = await this.em.find(SystemRoleMenu, {
      roleId: { $in: roleIds },
    });
    if (roleMenus.length === 0) return [];

    const menuIds = roleMenus.map((rm: SystemRoleMenu) => rm.menuId);
    const menus = await this.em.find(SystemMenu, {
      id: { $in: menuIds },
      type: 2,
      status: 0,
      deleted: false,
    });

    const permissions = new Set<string>();
    for (const menu of menus) {
      if (menu.permission) {
        permissions.add(menu.permission);
      }
    }

    return [...permissions];
  }
}
