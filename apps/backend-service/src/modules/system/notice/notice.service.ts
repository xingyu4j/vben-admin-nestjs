import {
  BusinessException,
  EntityManager,
  FilterQuery,
  GlobalErrorCode,
  PageResult,
} from '@vben/server';

import { Injectable, Logger } from '@nestjs/common';

import {
  CreateNoticeDTO,
  QueryNoticeDTO,
  UpdateNoticeDTO,
} from './dto/notice.dto.js';
import { SystemNotice } from './notice.entity.js';

@Injectable()
export class SystemNoticeService {
  private readonly logger = new Logger(SystemNoticeService.name);

  constructor(private readonly em: EntityManager) {}

  async create(dto: CreateNoticeDTO): Promise<void> {
    const notice = this.em.create(SystemNotice, dto);
    await this.em.persist(notice).flush();
  }

  async delete(id: number): Promise<void> {
    const notice = await this.em.findOne(SystemNotice, { id, deleted: false });
    if (!notice) {
      BusinessException.throw(GlobalErrorCode.BAD_REQUEST);
    }
    notice.deleted = true;
    await this.em.flush();
  }

  async getById(id: number): Promise<null | SystemNotice> {
    return this.em.findOne(SystemNotice, { id, deleted: false });
  }

  async getPage(query: QueryNoticeDTO): Promise<PageResult<SystemNotice>> {
    const where: FilterQuery<SystemNotice> = { deleted: false };

    if (query.title) {
      where.title = { $like: `%${query.title}%` };
    }
    if (query.type !== undefined) {
      where.type = query.type;
    }

    const [items, total] = await this.em.findAndCount(SystemNotice, where, {
      orderBy: { id: 'desc' },
      limit: query.pageSize,
      offset: (query.pageNo - 1) * query.pageSize,
    });

    return new PageResult(items, total);
  }

  async update(dto: UpdateNoticeDTO): Promise<void> {
    const notice = await this.em.findOne(SystemNotice, {
      id: dto.id,
      deleted: false,
    });
    if (!notice) {
      BusinessException.throw(GlobalErrorCode.BAD_REQUEST);
    }
    this.em.assign(notice, dto);
    await this.em.flush();
  }
}
