import type { Recordable } from '@vben/types';

import { requestClient } from '#/api/request';

export namespace SystemConfigApi {
  export interface Config {
    [key: string]: any;
    createTime?: string;
    id: number;
    key: string;
    name: string;
    remark?: string;
    type: number;
    value: string;
  }
}

/** 分页查询参数配置 */
async function getConfigPage(params: Recordable<any>) {
  return requestClient.get<{
    items: SystemConfigApi.Config[];
    total: number;
  }>('/system/config/page', { params });
}

/** 按key查询参数 */
async function getConfigByKey(key: string) {
  return requestClient.get<null | SystemConfigApi.Config>(
    `/system/config/key/${key}`,
  );
}

/** 创建参数配置 */
async function createConfig(
  data: Omit<SystemConfigApi.Config, 'createTime' | 'id'>,
) {
  return requestClient.post('/system/config/create', data);
}

/** 更新参数配置 */
async function updateConfig(data: Omit<SystemConfigApi.Config, 'createTime'>) {
  return requestClient.put('/system/config/update', data);
}

/** 删除参数配置 */
async function deleteConfig(id: number) {
  return requestClient.delete(`/system/config/delete/${id}`);
}

export {
  createConfig,
  deleteConfig,
  getConfigByKey,
  getConfigPage,
  updateConfig,
};
