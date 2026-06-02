import {
  BusinessException,
  EntityManager,
  FilterQuery,
  GlobalErrorCode,
  PageResult,
} from '@vben/server';

import { Injectable, Logger } from '@nestjs/common';

import { SystemConfig } from './config.entity.js';
import {
  CreateConfigDTO,
  QueryConfigDTO,
  UpdateConfigDTO,
} from './dto/config.dto.js';

@Injectable()
export class SystemConfigService {
  private readonly logger = new Logger(SystemConfigService.name);

  constructor(private readonly em: EntityManager) {}

  async create(dto: CreateConfigDTO): Promise<void> {
    const config = this.em.create(SystemConfig, dto);
    await this.em.persist(config).flush();
  }

  async delete(id: number): Promise<void> {
    const config = await this.em.findOne(SystemConfig, { id, deleted: false });
    if (!config) {
      BusinessException.throw(GlobalErrorCode.BAD_REQUEST);
    }
    config.deleted = true;
    await this.em.flush();
  }

  async getByKey(key: string): Promise<null | SystemConfig> {
    return this.em.findOne(SystemConfig, { key, deleted: false });
  }

  async getPage(query: QueryConfigDTO): Promise<PageResult<SystemConfig>> {
    const where: FilterQuery<SystemConfig> = { deleted: false };

    if (query.name) {
      where.name = { $like: `%${query.name}%` };
    }
    if (query.key) {
      where.key = { $like: `%${query.key}%` };
    }
    if (query.type !== undefined) {
      where.type = query.type;
    }

    const [items, total] = await this.em.findAndCount(SystemConfig, where, {
      orderBy: { id: 'desc' },
      limit: query.pageSize,
      offset: (query.pageNo - 1) * query.pageSize,
    });

    return new PageResult(items, total);
  }

  async update(dto: UpdateConfigDTO): Promise<void> {
    const config = await this.em.findOne(SystemConfig, {
      id: dto.id,
      deleted: false,
    });
    if (!config) {
      BusinessException.throw(GlobalErrorCode.BAD_REQUEST);
    }
    this.em.assign(config, dto);
    await this.em.flush();
  }
}
