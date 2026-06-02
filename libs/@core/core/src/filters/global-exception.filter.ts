import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';

import { BusinessException } from '../common/business.exception.js';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exception');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    let code = -1;
    let message = '系统异常';
    let error: any = null;
    let status = HttpStatus.OK;

    if (exception instanceof BusinessException) {
      code = exception.bizCode;
      message = exception.message;
      error = exception.message;
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exResponse = exception.getResponse();
      if (typeof exResponse === 'string') {
        message = exResponse;
      } else if (typeof exResponse === 'object') {
        const resp = exResponse as any;
        message = Array.isArray(resp.message)
          ? resp.message.join('; ')
          : resp.message || resp.error || message;
      }
      error = message;
    } else {
      message = (exception as any)?.message || '系统异常';
      error = (exception as any)?.stack || message;
    }

    this.logger.error(
      `[${request.method}] ${request.url} - ${message}`,
      (exception as any)?.stack,
    );

    response.status(status).json({ code, data: null, error, message });
  }
}
