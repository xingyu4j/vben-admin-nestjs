import type { Recordable } from '@vben/types';

import { requestClient } from '#/api/request';

export namespace SystemRoleApi {
  export interface SystemRole {
    [key: string]: any;
    code: string;
    createTime?: string;
    dataScope?: number;
    id: number;
    menuIds?: number[];
    name: string;
    remark?: string;
    sort?: number;
    status: number;
  }
}

/** 获取角色列表（分页） */
async function getRoleList(params: Recordable<any>) {
  return requestClient.get<{
    items: SystemRoleApi.SystemRole[];
    total: number;
  }>('/system/role/page', { params });
}

/** 获取角色简单列表 */
async function getRoleSimpleList() {
  return requestClient.get<SystemRoleApi.SystemRole[]>(
    '/system/role/simple-list',
  );
}

/** 创建角色 */
async function createRole(
  data: Omit<SystemRoleApi.SystemRole, 'createTime' | 'id'>,
) {
  return requestClient.post('/system/role/create', data);
}

/** 更新角色 */
async function updateRole(data: Omit<SystemRoleApi.SystemRole, 'createTime'>) {
  return requestClient.put('/system/role/update', data);
}

/** 删除角色 */
async function deleteRole(id: number) {
  return requestClient.delete(`/system/role/delete/${id}`);
}

export { createRole, deleteRole, getRoleList, getRoleSimpleList, updateRole };
