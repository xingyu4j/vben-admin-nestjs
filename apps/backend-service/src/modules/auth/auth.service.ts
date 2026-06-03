import {
  AuthService as BaseAuthService,
  BusinessException,
  EntityManager,
  GlobalErrorCode,
} from '@vben/server';

import { Injectable, Logger } from '@nestjs/common';

import { SystemLoginLog } from '../system/log/login-log.entity';
import { SystemMenu } from '../system/menu/menu.entity';
import { SystemRoleMenu } from '../system/role/role-menu.entity';
import { SystemUserRole } from '../system/role/user-role.entity';
import { SystemUser } from '../system/user/user.entity';

/** 简易 user-agent 解析：提取浏览器和操作系统 */
function parseUserAgent(ua: string): { browser: string; os: string } {
  if (!ua) return { browser: '', os: '' };

  let browser = '';
  let os = '';

  if (/Edg\/([\d.]+)/i.test(ua)) browser = `Edge/${RegExp.$1}`;
  else if (/Chrome\/([\d.]+)/i.test(ua)) browser = `Chrome/${RegExp.$1}`;
  else if (/Firefox\/([\d.]+)/i.test(ua)) browser = `Firefox/${RegExp.$1}`;
  else if (/Safari\/([\d.]+)/i.test(ua) && !/Chrome/i.test(ua))
    browser = `Safari/${RegExp.$1}`;
  else if (/MSIE\s([\d.]+)/i.test(ua)) browser = `IE/${RegExp.$1}`;
  else if (/Trident\/([\d.]+)/i.test(ua)) browser = 'IE/11';

  if (/Windows NT ([\d.]+)/i.test(ua)) os = `Windows ${RegExp.$1}`;
  else if (/Mac OS X ([\d_.]+)/i.test(ua))
    os = `macOS ${RegExp.$1.replaceAll('_', '.')}`;
  else if (/Android ([\d.]+)/i.test(ua)) os = `Android ${RegExp.$1}`;
  else if (/iPhone OS ([\d_]+)/i.test(ua))
    os = `iOS ${RegExp.$1.replaceAll('_', '.')}`;
  else if (/iPad.*OS ([\d_]+)/i.test(ua))
    os = `iPadOS ${RegExp.$1.replaceAll('_', '.')}`;
  else if (/Linux/i.test(ua)) os = 'Linux';

  return { browser, os };
}

/** 从请求头提取客户端 IP */
function getClientIp(ip: string): string {
  if (!ip) return '';
  return ip.split(',')[0].trim();
}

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
