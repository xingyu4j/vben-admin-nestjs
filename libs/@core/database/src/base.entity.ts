import { PrimaryKey, Property } from '@mikro-orm/decorators/legacy';

/**
 * 基础实体 — 所有业务实体继承此类
 *
 * 审计字段兼容 MySQL 和 PostgreSQL：
 * - bigint → MySQL: BIGINT, PostgreSQL: INT8
 * - datetime → MySQL: DATETIME, PostgreSQL: TIMESTAMP
 * - tinyint → MySQL: TINYINT, PostgreSQL: SMALLINT（MikroORM 自动映射）
 */
export abstract class BaseEntity {
  @PrimaryKey({ type: 'bigint', autoincrement: true })
  id!: number;

  @Property({ type: 'datetime', defaultRaw: 'now()' })
  createTime!: Date;

  @Property({
    type: 'datetime',
    defaultRaw: 'now()',
    onUpdate: () => new Date(),
  })
  updateTime!: Date;

  @Property({ type: 'bigint', nullable: true })
  createBy?: number;

  @Property({ type: 'bigint', nullable: true })
  updateBy?: number;

  @Property({ type: 'tinyint', default: 0 })
  deleted!: boolean;
}
