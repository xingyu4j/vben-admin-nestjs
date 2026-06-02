import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

export const OPERATE_LOG_KEY = 'operateLog';

export interface OperateLogOptions {
  module: string;
  name: string;
  type?: number; // 0=其他 1=新增 2=修改 3=删除
}

export const OperateLog = (options: OperateLogOptions) =>
  Reflect.metadata(OPERATE_LOG_KEY, options);

@Injectable()
export class OperateLogInterceptor implements NestInterceptor {
  constructor(private reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const logOptions = this.reflector.getAllAndOverride<OperateLogOptions>(
      OPERATE_LOG_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!logOptions) return next.handle();

    const _request = context.switchToHttp().getRequest();
    const startTime = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          const _duration = Date.now() - startTime;
          // TODO: 异步写入 system_operate_log 表
        },
        error: () => {
          const _duration = Date.now() - startTime;
          // TODO: 记录失败日志
        },
      }),
    );
  }
}
