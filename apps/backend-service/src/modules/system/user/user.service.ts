import {
  AuthService as BaseAuthService,
  BusinessException,
  GlobalErrorCode,
  PageResult,
} from '@vben/server';
import { EntityManager, FilterQuery } from '@vben/server';

import { Injectable, Logger } from '@nestjs/common';

import { SystemRole } from '../role/role.entity.js';
import { SystemUserRole } from '../role/user-role.entity.js';
import { CreateUserDTO, QueryUserDTO, UpdateUserDTO } from './dto/user.dto.js';
import { SystemUser } from './user.entity.js';

@Injectable()
export class SystemUserService {
  private readonly logger = new Logger(SystemUserService.name);

  constructor(
    private readonly em: EntityManager,
    private readonly baseAuthService: BaseAuthService,
  ) {}

  async create(dto: CreateUserDTO): Promise<void> {
    const user = this.em.create(SystemUser, {
      ...dto,
      password: await this.baseAuthService.hashPassword(dto.password),
    });
    await this.em.persist(user).flush();
  }

  async delete(id: number): Promise<void> {
    const user = await this.em.findOne(SystemUser, { id, deleted: false });
    if (!user) {
      BusinessException.throw(GlobalErrorCode.SYSTEM_USER_NOT_EXISTS);
    }
    user.deleted = true;
    await this.em.flush();
  }

  async getById(id: number): Promise<null | SystemUser> {
    return this.em.findOne(SystemUser, { id, deleted: false });
  }

  async getPage(query: QueryUserDTO): Promise<PageResult<SystemUser>> {
    const where: FilterQuery<SystemUser> = { deleted: false };

    if (query.username) {
      where.username = { $like: `%${query.username}%` };
    }
    if (query.nickname) {
      where.nickname = { $like: `%${query.nickname}%` };
    }
    if (query.mobile) {
      where.mobile = { $like: `%${query.mobile}%` };
    }
    if (query.status !== undefined) {
      where.status = query.status;
    }
    if (query.deptId) {
      where.deptId = query.deptId;
    }

    const [items, total] = await this.em.findAndCount(SystemUser, where, {
      orderBy: { id: 'desc' },
      limit: query.pageSize,
      offset: (query.pageNo - 1) * query.pageSize,
    });

    return new PageResult(items, total);
  }

  async getUserInfo(userId: number): Promise<{
    avatar: string;
    desc: string;
    homePath: string;
    realName: string;
    roles: string[];
    userId: number;
    username: string;
  }> {
    const user = await this.em.findOne(SystemUser, {
      id: userId,
      deleted: false,
    });
    if (!user) {
      BusinessException.throw(GlobalErrorCode.SYSTEM_USER_NOT_EXISTS);
    }

    // Get user's roles
    const userRoles = await this.em.find(SystemUserRole, { userId });
    let roleCodes: string[] = [];

    if (userRoles.length > 0) {
      const roleIds = userRoles.map((ur) => ur.roleId);
      const roles = await this.em.find(SystemRole, {
        id: { $in: roleIds },
        status: 0,
        deleted: false,
      });
      roleCodes = roles.map((r) => r.code);
    }

    return {
      userId: user.id,
      username: user.username,
      realName: user.nickname,
      avatar: user.avatar,
      roles: roleCodes,
      desc: user.remark || '',
      homePath: '/dashboard',
    };
  }

  async update(dto: UpdateUserDTO): Promise<void> {
    const user = await this.em.findOne(SystemUser, {
      id: dto.id,
      deleted: false,
    });
    if (!user) {
      BusinessException.throw(GlobalErrorCode.SYSTEM_USER_NOT_EXISTS);
    }

    if (dto.password) {
      dto.password = await this.baseAuthService.hashPassword(dto.password);
    }

    this.em.assign(user, dto);
    await this.em.flush();
  }
}
