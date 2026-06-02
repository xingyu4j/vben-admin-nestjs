import {
  BusinessException,
  EntityManager,
  FilterQuery,
  GlobalErrorCode,
  PageResult,
} from '@vben/server';

import { Injectable, Logger } from '@nestjs/common';

import { SystemDictData } from './dict-data.entity.js';
import { SystemDictType } from './dict-type.entity.js';
import {
  CreateDictDataDTO,
  CreateDictTypeDTO,
  QueryDictTypeDTO,
  UpdateDictDataDTO,
  UpdateDictTypeDTO,
} from './dto/dict.dto.js';

@Injectable()
export class SystemDictService {
  private readonly logger = new Logger(SystemDictService.name);

  constructor(private readonly em: EntityManager) {}

  async createDictData(dto: CreateDictDataDTO): Promise<void> {
    const dictData = this.em.create(SystemDictData, dto);
    await this.em.persist(dictData).flush();
  }

  async createDictType(dto: CreateDictTypeDTO): Promise<void> {
    const dictType = this.em.create(SystemDictType, dto);
    await this.em.persist(dictType).flush();
  }

  async deleteDictData(id: number): Promise<void> {
    const dictData = await this.em.findOne(SystemDictData, {
      id,
      deleted: false,
    });
    if (!dictData) {
      BusinessException.throw(GlobalErrorCode.BAD_REQUEST);
    }
    dictData.deleted = true;
    await this.em.flush();
  }

  async deleteDictType(id: number): Promise<void> {
    const dictType = await this.em.findOne(SystemDictType, {
      id,
      deleted: false,
    });
    if (!dictType) {
      BusinessException.throw(GlobalErrorCode.BAD_REQUEST);
    }
    dictType.deleted = true;
    await this.em.flush();
  }

  async getDictDataList(dictType: string): Promise<SystemDictData[]> {
    return this.em.find(
      SystemDictData,
      { dictType, deleted: false },
      { orderBy: { sort: 'asc', id: 'asc' } },
    );
  }

  async getDictTypePage(
    query: QueryDictTypeDTO,
  ): Promise<PageResult<SystemDictType>> {
    const where: FilterQuery<SystemDictType> = { deleted: false };

    if (query.name) {
      where.name = { $like: `%${query.name}%` };
    }
    if (query.type) {
      where.type = { $like: `%${query.type}%` };
    }
    if (query.status !== undefined) {
      where.status = query.status;
    }

    const [items, total] = await this.em.findAndCount(SystemDictType, where, {
      orderBy: { id: 'desc' },
      limit: query.pageSize,
      offset: (query.pageNo - 1) * query.pageSize,
    });

    return new PageResult(items, total);
  }

  async updateDictData(dto: UpdateDictDataDTO): Promise<void> {
    const dictData = await this.em.findOne(SystemDictData, {
      id: dto.id,
      deleted: false,
    });
    if (!dictData) {
      BusinessException.throw(GlobalErrorCode.BAD_REQUEST);
    }
    this.em.assign(dictData, dto);
    await this.em.flush();
  }

  async updateDictType(dto: UpdateDictTypeDTO): Promise<void> {
    const dictType = await this.em.findOne(SystemDictType, {
      id: dto.id,
      deleted: false,
    });
    if (!dictType) {
      BusinessException.throw(GlobalErrorCode.BAD_REQUEST);
    }
    this.em.assign(dictType, dto);
    await this.em.flush();
  }
}
