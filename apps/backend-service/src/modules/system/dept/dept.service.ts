import { BusinessException, GlobalErrorCode } from '@vben/server';
import { EntityManager } from '@vben/server';

import { Injectable, Logger } from '@nestjs/common';

import { SystemDept } from './dept.entity.js';
import { CreateDeptDTO, UpdateDeptDTO } from './dto/dept.dto.js';

@Injectable()
export class SystemDeptService {
  private readonly logger = new Logger(SystemDeptService.name);

  constructor(private readonly em: EntityManager) {}

  async create(dto: CreateDeptDTO): Promise<void> {
    const dept = this.em.create(SystemDept, dto);
    await this.em.persist(dept).flush();
  }

  async delete(id: number): Promise<void> {
    const dept = await this.em.findOne(SystemDept, { id, deleted: false });
    if (!dept) {
      BusinessException.throw(GlobalErrorCode.SYSTEM_DEPT_NOT_EXISTS);
    }
    dept.deleted = true;
    await this.em.flush();
  }

  async getById(id: number): Promise<null | SystemDept> {
    return this.em.findOne(SystemDept, { id, deleted: false });
  }

  async getList(): Promise<SystemDept[]> {
    const depts = await this.em.find(
      SystemDept,
      { deleted: false },
      { orderBy: { sort: 'asc', id: 'asc' } },
    );
    return this.buildTree(depts);
  }

  async getSimpleList(): Promise<SystemDept[]> {
    return this.em.find(
      SystemDept,
      { status: 0, deleted: false },
      { orderBy: { sort: 'asc', id: 'asc' } },
    );
  }

  async update(dto: UpdateDeptDTO): Promise<void> {
    const dept = await this.em.findOne(SystemDept, {
      id: dto.id,
      deleted: false,
    });
    if (!dept) {
      BusinessException.throw(GlobalErrorCode.SYSTEM_DEPT_NOT_EXISTS);
    }
    this.em.assign(dept, dto);
    await this.em.flush();
  }

  private buildTree(depts: SystemDept[]): SystemDept[] {
    const map = new Map<number, SystemDept & { children: SystemDept[] }>();
    const roots: (SystemDept & { children: SystemDept[] })[] = [];

    for (const dept of depts) {
      map.set(dept.id, { ...dept, children: [] });
    }

    for (const dept of depts) {
      const node = map.get(dept.id);
      if (dept.parentId === 0) {
        roots.push(node);
      } else {
        const parent = map.get(dept.parentId);
        if (parent) {
          parent.children.push(node);
        } else {
          roots.push(node);
        }
      }
    }

    return roots;
  }
}
