import { EntityManager, FilterQuery, PageResult } from '@vben/server';

import { Injectable, Logger } from '@nestjs/common';

import { QueryLoginLogDTO, QueryOperateLogDTO } from './dto/log.dto.js';
import { SystemLoginLog } from './login-log.entity.js';
import { SystemOperateLog } from './operate-log.entity.js';

@Injectable()
export class SystemLogService {
  private readonly logger = new Logger(SystemLogService.name);

  constructor(private readonly em: EntityManager) {}

  async getLoginLogPage(
    query: QueryLoginLogDTO,
  ): Promise<PageResult<SystemLoginLog>> {
    const where: FilterQuery<SystemLoginLog> = {};

    if (query.username) {
      where.username = { $like: `%${query.username}%` };
    }
    if (query.ipaddr) {
      where.ipaddr = { $like: `%${query.ipaddr}%` };
    }
    if (query.status !== undefined) {
      where.status = query.status;
    }

    const [items, total] = await this.em.findAndCount(SystemLoginLog, where, {
      orderBy: { id: 'desc' },
      limit: query.pageSize,
      offset: (query.pageNo - 1) * query.pageSize,
    });

    return new PageResult(items, total);
  }

  async getOperateLogPage(
    query: QueryOperateLogDTO,
  ): Promise<PageResult<SystemOperateLog>> {
    const where: FilterQuery<SystemOperateLog> = {};

    if (query.title) {
      where.title = { $like: `%${query.title}%` };
    }
    if (query.businessType !== undefined) {
      where.businessType = query.businessType;
    }
    if (query.operName) {
      where.operName = { $like: `%${query.operName}%` };
    }
    if (query.status !== undefined) {
      where.status = query.status;
    }

    const [items, total] = await this.em.findAndCount(SystemOperateLog, where, {
      orderBy: { id: 'desc' },
      limit: query.pageSize,
      offset: (query.pageNo - 1) * query.pageSize,
    });

    return new PageResult(items, total);
  }
}
