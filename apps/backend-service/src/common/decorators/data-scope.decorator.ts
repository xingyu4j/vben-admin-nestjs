/**
 * Data scope decorator — marks a controller/handler with data permission scope.
 *
 * The `deptField` parameter specifies which entity field maps to the department ID.
 * Services read this metadata via Reflector to apply data-scope WHERE conditions.
 *
 * Usage:
 *   @DataScope('deptId')   // filter by entity.deptId
 *   @DataScope()            // default: filter by entity.deptId
 */

import { SetMetadata } from '@nestjs/common';

export const DATA_SCOPE_KEY = 'dataScope';

export interface DataScopeOptions {
  /** Entity field that stores the department ID (default: 'deptId') */
  deptField: string;
}

/**
 * @DataScope decorator — attach to a controller method or class to enable
 * data-scope filtering. The guard reads this metadata to know which entity
 * field should be filtered.
 */
export const DataScope = (deptField = 'deptId') =>
  SetMetadata(DATA_SCOPE_KEY, { deptField });
