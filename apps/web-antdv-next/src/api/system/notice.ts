import type { Recordable } from '@vben/types';

import { requestClient } from '#/api/request';

export namespace SystemNoticeApi {
  export interface Notice {
    [key: string]: any;
    content?: string;
    createTime?: string;
    id: number;
    remark?: string;
    status: number;
    title: string;
    type: number;
  }
}

/** 分页查询通知公告 */
async function getNoticePage(params: Recordable<any>) {
  return requestClient.get<{
    items: SystemNoticeApi.Notice[];
    total: number;
  }>('/system/notice/page', { params });
}

/** 获取通知公告详情 */
async function getNoticeById(id: number) {
  return requestClient.get<SystemNoticeApi.Notice>(`/system/notice/get/${id}`);
}

/** 创建通知公告 */
async function createNotice(
  data: Omit<SystemNoticeApi.Notice, 'createTime' | 'id'>,
) {
  return requestClient.post('/system/notice/create', data);
}

/** 更新通知公告 */
async function updateNotice(data: Omit<SystemNoticeApi.Notice, 'createTime'>) {
  return requestClient.put('/system/notice/update', data);
}

/** 删除通知公告 */
async function deleteNotice(id: number) {
  return requestClient.delete(`/system/notice/delete/${id}`);
}

export {
  createNotice,
  deleteNotice,
  getNoticeById,
  getNoticePage,
  updateNotice,
};
