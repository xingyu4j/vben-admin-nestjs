import type { Recordable } from '@vben/types';

import { requestClient } from '#/api/request';

export namespace SystemDictApi {
  export interface DictType {
    [key: string]: any;
    createTime?: string;
    id: number;
    name: string;
    remark?: string;
    status: number;
    type: string;
  }

  export interface DictData {
    [key: string]: any;
    cssClass?: string;
    dictType: string;
    id: number;
    label: string;
    listClass?: string;
    remark?: string;
    sort?: number;
    status: number;
    value: string;
  }
}

/** 分页查询字典类型 */
async function getDictTypePage(params: Recordable<any>) {
  return requestClient.get<{
    items: SystemDictApi.DictType[];
    total: number;
  }>('/system/dict-type/page', { params });
}

/** 创建字典类型 */
async function createDictType(
  data: Omit<SystemDictApi.DictType, 'createTime' | 'id'>,
) {
  return requestClient.post('/system/dict-type/create', data);
}

/** 更新字典类型 */
async function updateDictType(
  data: Omit<SystemDictApi.DictType, 'createTime'>,
) {
  return requestClient.put('/system/dict-type/update', data);
}

/** 删除字典类型 */
async function deleteDictType(id: number) {
  return requestClient.delete(`/system/dict-type/delete/${id}`);
}

/** 获取字典数据列表 */
async function getDictDataList(dictType: string) {
  return requestClient.get<SystemDictApi.DictData[]>('/system/dict-data/list', {
    params: { dictType },
  });
}

/** 创建字典数据 */
async function createDictData(data: Omit<SystemDictApi.DictData, 'id'>) {
  return requestClient.post('/system/dict-data/create', data);
}

/** 更新字典数据 */
async function updateDictData(data: SystemDictApi.DictData) {
  return requestClient.put('/system/dict-data/update', data);
}

/** 删除字典数据 */
async function deleteDictData(id: number) {
  return requestClient.delete(`/system/dict-data/delete/${id}`);
}

export {
  createDictData,
  createDictType,
  deleteDictData,
  deleteDictType,
  getDictDataList,
  getDictTypePage,
  updateDictData,
  updateDictType,
};
