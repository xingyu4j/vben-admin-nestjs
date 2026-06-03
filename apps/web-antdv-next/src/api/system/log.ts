import type { Recordable } from '@vben/types';

import { requestClient } from '#/api/request';

export namespace SystemLogApi {
  export interface OperateLog {
    [key: string]: any;
    businessType: number;
    createTime?: string;
    errorMsg?: string;
    id: number;
    jsonResult?: string;
    method?: string;
    operIp?: string;
    operName?: string;
    operParam?: string;
    operTime?: string;
    operUrl?: string;
    requestMethod?: string;
    status: number;
    title?: string;
  }

  export interface LoginLog {
    [key: string]: any;
    browser?: string;
    createTime?: string;
    id: number;
    ipaddr?: string;
    loginLocation?: string;
    loginTime?: string;
    msg?: string;
    os?: string;
    status: number;
    username?: string;
  }
}

/** 分页查询操作日志 */
async function getOperateLogPage(params: Recordable<any>) {
  return requestClient.get<{
    items: SystemLogApi.OperateLog[];
    total: number;
  }>('/system/operate-log/page', { params });
}

/** 分页查询登录日志 */
async function getLoginLogPage(params: Recordable<any>) {
  return requestClient.get<{
    items: SystemLogApi.LoginLog[];
    total: number;
  }>('/system/login-log/page', { params });
}

export { getLoginLogPage, getOperateLogPage };
