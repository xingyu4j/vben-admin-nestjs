export class CommonResult<T = any> {
  code: number;
  data: T;
  error: any;
  message: string;

  private constructor(code: number, data: T, error: any, message: string) {
    this.code = code;
    this.data = data;
    this.error = error;
    this.message = message;
  }

  static success<T>(data: T): CommonResult<T> {
    return new CommonResult<T>(0, data, null, 'ok');
  }

  static error(message: string, error?: any): CommonResult<null> {
    return new CommonResult<null>(-1, null, error || message, message);
  }
}
