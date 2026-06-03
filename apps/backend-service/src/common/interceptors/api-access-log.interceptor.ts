/**
 * API 访问日志拦截器 — 记录所有 API 请求
 *
 * 不需要装饰器，所有请求都会被记录。
 * 使用 MikroORM 的 em.fork() 创建独立 EntityManager，异步写入不阻塞响应。
 * 可通过 @SkipAccessLog() 装饰器跳过特定接口。
 */

import type { Observable } from 'rxjs';

import { MikroORM } from '@vben/server';

import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { catchError, tap } from 'rxjs/operators';

import { ApiAccessLog } from '../../modules/system/log/api-access-log.entity';

export const SKIP_ACCESS_LOG_KEY = 'skipAccessLog';

/** 跳过 API 访问日志的装饰器 */
export const SkipAccessLog = () => SetMetadata(SKIP_ACCESS_LOG_KEY, true);

/** 简易 user-agent 解析：提取浏览器和操作系统信息 */
function parseUserAgent(ua: string): { browser: string; os: string } {
  if (!ua) return { browser: '', os: '' };

  let browser = '';
  let os = '';

  // 浏览器
  if (/Edg\/([\d.]+)/i.test(ua)) browser = `Edge/${RegExp.$1}`;
  else if (/Chrome\/([\d.]+)/i.test(ua)) browser = `Chrome/${RegExp.$1}`;
  else if (/Firefox\/([\d.]+)/i.test(ua)) browser = `Firefox/${RegExp.$1}`;
  else if (/Safari\/([\d.]+)/i.test(ua) && !/Chrome/i.test(ua))
    browser = `Safari/${RegExp.$1}`;
  else if (/MSIE\s([\d.]+)/i.test(ua)) browser = `IE/${RegExp.$1}`;
  else if (/Trident\/([\d.]+)/i.test(ua)) browser = 'IE/11';

  // 操作系统
  if (/Windows NT ([\d.]+)/i.test(ua)) os = `Windows ${RegExp.$1}`;
  else if (/Mac OS X ([\d_.]+)/i.test(ua))
    os = `macOS ${RegExp.$1.replaceAll('_', '.')}`;
  else if (/Android ([\d.]+)/i.test(ua)) os = `Android ${RegExp.$1}`;
  else if (/iPhone OS ([\d_]+)/i.test(ua))
    os = `iOS ${RegExp.$1.replaceAll('_', '.')}`;
  else if (/iPad.*OS ([\d_]+)/i.test(ua))
    os = `iPadOS ${RegExp.$1.replaceAll('_', '.')}`;
  else if (/Linux/i.test(ua)) os = 'Linux';

  return { browser, os };
}

/** 从请求中提取客户端 IP */
function getClientIp(req: any): string {
  const forwarded = req.headers?.['x-forwarded-for'];
  if (forwarded) {
    return (Array.isArray(forwarded) ? forwarded[0] : forwarded)
      .split(',')[0]
      .trim();
  }
  return req.headers?.['x-real-ip'] || req.ip || '';
}

/** 截断过长的字符串 */
function truncate(str: string, maxLen = 65_535): string {
  if (!str) return '';
  return str.length > maxLen ? str.slice(0, maxLen) : str;
}

@Injectable()
export class ApiAccessLogInterceptor implements NestInterceptor {
  private readonly logger = new Logger(ApiAccessLogInterceptor.name);

  constructor(
    private readonly reflector: Reflector,
    private readonly orm: MikroORM,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    // 检查是否需要跳过
    const skip = this.reflector.getAllAndOverride<boolean>(
      SKIP_ACCESS_LOG_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (skip) return next.handle();

    const req = context.switchToHttp().getRequest();
    const beginTime = new Date();
    const userAgent = req.headers?.['user-agent'] || '';
    const { browser, os } = parseUserAgent(userAgent);
    const body =
      req.body && Object.keys(req.body).length > 0 ? req.body : undefined;

    return next.handle().pipe(
      tap((responseBody) => {
        const endTime = new Date();
        this.saveLog({
          req,
          beginTime,
          endTime,
          userAgent,
          browser,
          os,
          requestBody: body,
          responseBody,
          statusCode: context.switchToHttp().getResponse().statusCode,
          errorMsg: undefined,
        }).catch((error) =>
          this.logger.error('Failed to save access log', error),
        );
      }),
      catchError((err) => {
        const endTime = new Date();
        const statusCode =
          err?.getStatus?.() || err?.status || err?.statusCode || 500;
        this.saveLog({
          req,
          beginTime,
          endTime,
          userAgent,
          browser,
          os,
          requestBody: body,
          responseBody: undefined,
          statusCode,
          errorMsg: err?.message || String(err),
        }).catch((error) =>
          this.logger.error('Failed to save access log', error),
        );
        throw err;
      }),
    );
  }

  private async saveLog(params: {
    beginTime: Date;
    browser: string;
    endTime: Date;
    errorMsg: string | undefined;
    os: string;
    req: any;
    requestBody: any;
    responseBody: any;
    statusCode: number;
    userAgent: string;
  }): Promise<void> {
    const {
      beginTime,
      browser,
      endTime,
      errorMsg,
      os,
      requestBody,
      req,
      responseBody,
      statusCode,
      userAgent,
    } = params;

    try {
      const em = this.orm.em.fork();
      const user = req.user; // JWT strategy 设置的 { id, tenantId }
      const duration = endTime.getTime() - beginTime.getTime();

      const log = em.create(ApiAccessLog, {
        userId: user?.id,
        userName: user?.id ? String(user.id) : undefined,
        applicationName: 'backend-service',
        requestUrl: req.originalUrl || req.url || '',
        requestMethod: req.method,
        requestBody: requestBody
          ? truncate(JSON.stringify(requestBody))
          : undefined,
        responseBody: responseBody
          ? truncate(JSON.stringify(responseBody))
          : undefined,
        userAgent,
        browser,
        os,
        ip: getClientIp(req),
        beginTime,
        endTime,
        duration,
        statusCode,
        errorMsg: errorMsg ? truncate(errorMsg) : undefined,
      } as any);

      em.persist(log);
      await em.flush();
    } catch (error) {
      this.logger.error('Access log save failed', error);
    }
  }
}
