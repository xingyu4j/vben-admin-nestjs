import type {
  EntityData,
  EntityManager,
  FromEntityType,
} from '@mikro-orm/core';

/**
 * 安全地将 DTO 的字段赋值到实体上，忽略值为 `undefined` 的属性。
 *
 * MikroORM 的 `em.assign` 默认会把 DTO 中显式 `undefined` 的属性也写入实体，
 * 对于非空字段（如 `parentId!`、`type!`）会抛出
 * "You must pass a non-undefined value to the property ..." 错误。
 *
 * 部分更新（PATCH 语义）场景下应只更新调用方实际传入的字段，
 * 因此这里先剔除 `undefined`（保留 `null`，以支持显式置空）。
 *
 * 参数 `dto` 用 `object` 而非 `Record<string, unknown>`：NestJS 的 DTO 是 `class`，
 * 类声明没有隐式字符串索引签名，无法赋给 `Record<string, unknown>`；`object` 则可接受
 * 类实例、普通对象字面量与解构剩余对象。`Object.entries` 仍按 `entries(o: {})` 重载工作。
 *
 * @param em      EntityManager 实例
 * @param entity  已被管理的目标实体
 * @param dto     来源数据（通常是经过校验的 DTO）
 * @returns       传入的实体（已更新）
 */
export function assignDefined<T extends object>(
  em: EntityManager,
  entity: T,
  dto: object,
): T {
  const defined: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(dto)) {
    if (value !== undefined) {
      defined[key] = value;
    }
  }
  // 转换为 MikroORM `assign` 期望的 `EntityData<FromEntityType<T>>`：
  // 该类型正是其重载约束所要求的形态，使内部的 `IsSubset<X, X>` 自反折叠为 `{}`，
  // 从而让泛型包装函数通过编译（`Partial<T>` 因泛型未实例化无法满足该约束）。
  return em.assign(entity, defined as EntityData<FromEntityType<T>>);
}
