import {
  AuthService as BaseAuthService,
  BusinessException,
  EntityManager,
  GlobalErrorCode,
} from '@vben/server';
import { getClientIp, parseUserAgent } from '@vben/server-utils';

import { Injectable, Logger } from '@nestjs/common';

import { SystemLoginLog } from '../system/log/login-log.entity';
import { SystemMenu } from '../system/menu/menu.entity';
import { SystemRoleMenu } from '../system/role/role-menu.entity';
import { SystemUserRole } from '../system/role/user-role.entity';
import { SystemUser } from '../system/user/user.entity';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly em: EntityManager,
    private readonly baseAuthService: BaseAuthService,
  ) {}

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

  /**
   * 用户登录
   * @param username 用户名
   * @param password 密码
   * @param loginInfo 登录请求信息（用于记录登录日志）
   */
  async login(
    username: string,
    password: string,
    loginInfo?: { ip: string; userAgent: string },
  ): Promise<{ accessToken: string; refreshToken: string }> {
    try {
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

      // 异步记录登录成功日志
      if (loginInfo) {
        this.recordLoginLog(username, loginInfo, 0).catch((error) =>
          this.logger.error('Failed to save login log', error),
        );
      }

      return { accessToken, refreshToken };
    } catch (error) {
      // 异步记录登录失败日志
      if (loginInfo) {
        this.recordLoginLog(
          username,
          loginInfo,
          1,
          (error as Error).message,
        ).catch((error_) =>
          this.logger.error('Failed to save login log', error_),
        );
      }
      throw error;
    }
  }

  async refresh(refreshToken: string): Promise<string> {
    const payload = await this.baseAuthService.verifyToken(refreshToken);
    return this.baseAuthService.signAccessToken({
      sub: payload.sub,
      tenantId: payload.tenantId,
    });
  }

  /**
   * 异步写入登录日志
   */
  private async recordLoginLog(
    username: string,
    loginInfo: { ip: string; userAgent: string },
    status: number,
    msg?: string,
  ): Promise<void> {
    try {
      const em = this.em.fork();
      const { browser, os } = parseUserAgent(loginInfo.userAgent);

      const log = em.create(SystemLoginLog, {
        username,
        ipaddr: getClientIp(loginInfo.ip),
        browser,
        os,
        status,
        msg,
        loginTime: new Date(),
      });

      em.persist(log);
      await em.flush();
    } catch (error) {
      this.logger.error('Login log save failed', error);
    }
  }
}
