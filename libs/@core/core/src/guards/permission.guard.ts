import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { PERMISSION_KEY } from '../decorators/permission.decorator.js';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermission = this.reflector.getAllAndOverride<string>(
      PERMISSION_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!requiredPermission) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user) throw new ForbiddenException('未获取到用户信息');

    // 超级管理员跳过
    if (user.id === 1) return true;

    const permissions: string[] = user.permissions || [];
    const has = permissions.some(
      (p) => p === '*:*:*' || p === requiredPermission,
    );
    if (!has) {
      throw new ForbiddenException(`没有权限: ${requiredPermission}`);
    }
    return true;
  }
}
