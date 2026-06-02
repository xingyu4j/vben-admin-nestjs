import { HttpException, HttpStatus } from '@nestjs/common';

import { ErrorCode } from './error-code.js';

export class BusinessException extends HttpException {
  public readonly bizCode: number;

  constructor(errorCode: ErrorCode) {
    super(errorCode.msg, HttpStatus.OK);
    this.bizCode = errorCode.code;
  }

  static throw(errorCode: ErrorCode): never {
    throw new BusinessException(errorCode);
  }
}
