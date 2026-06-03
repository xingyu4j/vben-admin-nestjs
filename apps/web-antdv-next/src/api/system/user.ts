import type { Recordable } from '@vben/types';

import { requestClient } from '#/api/request';

export namespace SystemUserApi {
  export interface SystemUser {
    [key: string]: any;
    avatar?: string;
    createTime?: string;
    deptId?: number;
    email?: string;
    id: number;
    mobile?: string;
    nickname: string;
    remark?: string;
    sex?: number;
    status: number;
    username: string;
  }
}

/** 获取用户列表（分页） */
async function getUserList(params: Recordable<any>) {
  return requestClient.get<{
    items: SystemUserApi.SystemUser[];
    total: number;
  }>('/system/user/page', { params });
}

/** 创建用户 */
async function createUser(
  data: Omit<SystemUserApi.SystemUser, 'createTime' | 'id'> & {
    password?: string;
  },
) {
  return requestClient.post('/system/user/create', data);
}

/** 更新用户 */
async function updateUser(
  data: Omit<SystemUserApi.SystemUser, 'createTime'> & {
    password?: string;
  },
) {
  return requestClient.put('/system/user/update', data);
}

/** 删除用户 */
async function deleteUser(id: number) {
  return requestClient.delete(`/system/user/delete/${id}`);
}

export { createUser, deleteUser, getUserList, updateUser };
