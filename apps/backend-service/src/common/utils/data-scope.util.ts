/**
 * Data scope utility — builds MikroORM FilterQuery conditions based on
 * the current user's data permission scope.
 *
 * Usage in a service method:
 *   const conditions = buildDataScopeConditions(request.user.dataScope, 'deptId');
 *   Object.assign(where, conditions);
 */

import type { FilterQuery } from '@vben/server';

/** Data scope object attached to request.user by DataScopeGuard */
export interface DataScope {
  /** User's own department ID */
  deptId: number;
  /** Custom department IDs (for scope=2) or resolved child dept IDs (for scope=4) */
  deptIds: number[];
  /** Data scope level: 1=全部, 2=自定义, 3=本部门, 4=本部门及以下, 5=仅本人 */
  scope: number;
  /** Current user ID */
  userId: number;
}

/**
 * Build MikroORM FilterQuery conditions based on the user's data scope.
 *
 * @param dataScope - The user's data scope info (from request.user.dataScope)
 * @param deptField - The entity field that stores the department ID (default: 'deptId')
 * @returns FilterQuery conditions to merge into the WHERE clause
 */
export function buildDataScopeConditions<T = any>(
  dataScope: DataScope | undefined,
  deptField = 'deptId',
): FilterQuery<T> {
  // No data scope info means no filtering (shouldn't happen if guard is active)
  if (!dataScope) {
    return {};
  }

  switch (dataScope.scope) {
    // 1=全部数据 — no filter
    case 1: {
      return {};
    }

    // 2=自定义数据 — filter by custom dept IDs
    case 2: {
      if (!dataScope.deptIds || dataScope.deptIds.length === 0) {
        // No custom depts configured → block all data
        return { id: -1 } as FilterQuery<T>;
      }
      return { [deptField]: { $in: dataScope.deptIds } } as FilterQuery<T>;
    }

    // 3=本部门数据 — filter by user's own department
    case 3: {
      return { [deptField]: dataScope.deptId } as FilterQuery<T>;
    }

    // 4=本部门及以下数据 — filter by user's dept + all child depts
    case 4: {
      if (!dataScope.deptIds || dataScope.deptIds.length === 0) {
        // Only the user's own dept
        return { [deptField]: dataScope.deptId } as FilterQuery<T>;
      }
      return { [deptField]: { $in: dataScope.deptIds } } as FilterQuery<T>;
    }

    // 5=仅本人数据 — filter by createBy (record creator)
    case 5: {
      return { createBy: dataScope.userId } as FilterQuery<T>;
    }

    default: {
      return {};
    }
  }
}
