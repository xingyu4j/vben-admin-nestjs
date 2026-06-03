/**
 * 操作日志拦截器 — 记录带 @OperateLog 装饰器的接口操作
 *
 * 在请求完成后异步写入 system_operate_log 表，不阻塞响应。
 * 使用 MikroORM 的 em.fork() 创建独立 EntityManager，避免请求上下文依赖。
 */

import type { Observable } from 'rxjs';

import type { OperateLogOptions } from '@vben/server';

import { MikroORM, OPERATE_LOG_KEY } from '@vben/server';

import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { tap } from 'rxjs/operators';

import { SystemOperateLog } from '../../modules/system/log/operate-log.entity';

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
export class OperateLogInterceptor implements NestInterceptor {
  private readonly logger = new Logger(OperateLogInterceptor.name);

  constructor(
    private readonly reflector: Reflector,
    private readonly orm: MikroORM,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const logOptions = this.reflector.getAllAndOverride<OperateLogOptions>(
      OPERATE_LOG_KEY,
      [context.getHandler(), context.getClass()],
    );

    // 没有 @OperateLog 装饰器的接口直接跳过
    if (!logOptions) return next.handle();

    const req = context.switchToHttp().getRequest();
    const startTime = Date.now();

    return next.handle().pipe(
      tap({
        next: (responseBody) => {
          const duration = Date.now() - startTime;
          this.saveLog({
            logOptions,
            req,
            status: 0,
            responseBody,
            duration,
            startTime,
            errorMsg: undefined,
          }).catch((error) =>
            this.logger.error('Failed to save operate log', error),
          );
        },
        error: (err) => {
          const duration = Date.now() - startTime;
          this.saveLog({
            logOptions,
            req,
            status: 1,
            responseBody: undefined,
            duration,
            startTime,
            errorMsg: err?.message || String(err),
          }).catch((error) =>
            this.logger.error('Failed to save operate log', error),
          );
        },
      }),
    );
  }

  private async saveLog(params: {
    duration: number;
    errorMsg: string | undefined;
    logOptions: OperateLogOptions;
    req: any;
    responseBody: any;
    startTime: number;
    status: number;
  }): Promise<void> {
    const { errorMsg, logOptions, req, responseBody, startTime, status } =
      params;

    try {
      // 使用独立的 EntityManager fork，不依赖请求上下文
      const em = this.orm.em.fork();

      const user = req.user; // JWT strategy 设置的 { id, tenantId }
      const body =
        req.body && Object.keys(req.body).length > 0 ? req.body : undefined;

      const log = em.create(SystemOperateLog, {
        title: `${logOptions.module}:${logOptions.name}`,
        businessType: logOptions.type ?? 0,
        method: req.route?.path || '',
        requestMethod: req.method,
        operUrl: req.originalUrl || req.url || '',
        operParam: body ? truncate(JSON.stringify(body)) : undefined,
        jsonResult: responseBody
          ? truncate(JSON.stringify(responseBody))
          : undefined,
        status,
        errorMsg: errorMsg ? truncate(errorMsg) : undefined,
        operTime: new Date(startTime),
        operIp: getClientIp(req),
        operName: user?.id ? String(user.id) : '',
      } as any);

      em.persist(log);
      await em.flush();
    } catch (error) {
      this.logger.error('Operate log save failed', error);
    }
  }
}
