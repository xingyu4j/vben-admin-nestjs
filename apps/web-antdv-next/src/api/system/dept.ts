import { requestClient } from '#/api/request';

export namespace SystemDeptApi {
  export interface SystemDept {
    [key: string]: any;
    children?: SystemDept[];
    createTime?: string;
    email?: string;
    id: number;
    leader?: string;
    name: string;
    parentId: number;
    phone?: string;
    remark?: string;
    sort?: number;
    status: number;
  }
}

/** 获取部门列表（树形） */
async function getDeptList() {
  return requestClient.get<Array<SystemDeptApi.SystemDept>>(
    '/system/dept/list',
  );
}

/** 获取部门简单列表 */
async function getDeptSimpleList() {
  return requestClient.get<SystemDeptApi.SystemDept[]>(
    '/system/dept/simple-list',
  );
}

/** 创建部门 */
async function createDept(
  data: Omit<SystemDeptApi.SystemDept, 'children' | 'createTime' | 'id'>,
) {
  return requestClient.post('/system/dept/create', data);
}

/** 更新部门 */
async function updateDept(
  data: Omit<SystemDeptApi.SystemDept, 'children' | 'createTime'>,
) {
  return requestClient.put('/system/dept/update', data);
}

/** 删除部门 */
async function deleteDept(id: number) {
  return requestClient.delete(`/system/dept/delete/${id}`);
}

export { createDept, deleteDept, getDeptList, getDeptSimpleList, updateDept };
