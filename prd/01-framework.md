# libs/core — 核心框架库设计

> 对应 ruoyi 的 yudao-framework + yudao-common，是所有模块的地基。

## 包信息

- **name**: `@shuduo/core`
- **路径**: `libs/core/`
- **职责**: 认证、权限、数据库、响应格式、异常处理、日志、配置

## 目录结构

```
libs/core/
├── src/
│   ├── index.ts                   # 统一导出
│   ├── database/
│   │   ├── index.ts
│   │   ├── base.entity.ts         # 基础实体（审计字段）
│   │   └── database.module.ts     # MikroORM 全局模块
│   ├── common/
│   │   ├── index.ts
│   │   ├── common-result.ts       # 统一响应包装
│   │   ├── page-param.ts          # 分页参数
│   │   ├── page-result.ts         # 分页结果
│   │   ├── error-code.ts          # 错误码定义
│   │   └── business.exception.ts  # 业务异常
│   ├── auth/
│   │   ├── index.ts
│   │   ├── auth.module.ts         # 认证模块
│   │   ├── auth.service.ts        # JWT 签发/密码加密
│   │   ├── jwt.strategy.ts        # Passport JWT 策略
│   │   └── jwt-auth.guard.ts      # JWT 认证守卫
│   ├── guards/
│   │   ├── index.ts
│   │   └── permission.guard.ts    # 权限校验守卫
│   ├── decorators/
│   │   ├── index.ts
│   │   ├── public.decorator.ts    # 跳过认证
│   │   ├── permission.decorator.ts # 权限标记
│   │   ├── current-user.decorator.ts # 获取当前用户
│   │   └── api-pager.decorator.ts # Swagger 分页参数
│   ├── interceptors/
│   │   ├── index.ts
│   │   ├── transform.interceptor.ts  # 响应格式转换
│   │   └── operate-log.interceptor.ts # 操作日志
│   └── filters/
│       ├── index.ts
│       └── global-exception.filter.ts # 全局异常处理
├── package.json
├── tsconfig.json
└── README.md
```

## 详细设计

### 1. database/base.entity.ts

```typescript
import { PrimaryKey, Property } from '@mikro-orm/core';

/**
 * 基础实体 — 所有业务实体继承此类
 * 对应 ruoyi 的 BaseDO，自动获得审计字段和软删除
 */
export abstract class BaseEntity {
  @PrimaryKey({ type: 'bigint', autoincrement: true })
  id!: number;

  @Property({ type: 'datetime', defaultRaw: 'now()' })
  createTime!: Date;

  @Property({
    type: 'datetime',
    defaultRaw: 'now()',
    onUpdate: () => new Date(),
  })
  updateTime!: Date;

  @Property({ type: 'bigint', nullable: true })
  createBy?: number;

  @Property({ type: 'bigint', nullable: true })
  updateBy?: number;

  @Property({ type: 'tinyint', default: 0 })
  deleted!: boolean;
}
```

**对应关系：** | ruoyi Java | NestJS | |---|---| | `@TableField(fill = FieldFill.INSERT)` createTime | `@Property({ defaultRaw: 'now()' })` | | `@TableField(fill = FieldFill.INSERT_UPDATE)` updateTime | `@Property({ onUpdate: () => new Date() })` | | `createBy` / `updateBy` | `@Property({ type: 'bigint' })` + EventSubscriber 自动填充 | | `deleted` (0/1) | `@Property({ type: 'tinyint', default: 0 })` |

### 2. database/database.module.ts

```typescript
import { Global, Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConfigService } from '@nestjs/config';

@Global()
@Module({
  imports: [
    MikroOrmModule.forRootAsync({
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 3306),
        user: config.get('DB_USER', 'root'),
        password: config.get('DB_PASS', ''),
        dbName: config.get('DB_NAME', 'shuduo'),
        entities: ['dist/**/*.entity.js'],
        entitiesTs: ['src/**/*.entity.ts'],
        debug: config.get('DB_DEBUG', 'false') === 'true',
        timezone: '+08:00',
        charset: 'utf8mb4',
        autoLoadEntities: true,
      }),
      inject: [ConfigService],
    }),
  ],
})
export class DatabaseModule {}
```

### 3. common/common-result.ts

**Vben 前端约定的响应格式：**

```typescript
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
```

**为什么有 `error` 字段：**

- Vben 的 `errorMessageResponseInterceptor` 会读 `error?.response?.data?.error` 或 `error?.response?.data?.message`
- 成功时 `error: null`，失败时 `error` 放详细错误信息

### 4. common/page-param.ts

```typescript
import { IsInt, Min, Max, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class PageParam {
  @ApiPropertyOptional({ description: '页码，从 1 开始', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pageNo: number = 1;

  @ApiPropertyOptional({ description: '每页条数，最大 200', default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  pageSize: number = 10;
}
```

**字段名 `pageNo`/`pageSize`：** 与 Vben 的 `PageFetchParams` 一致。

### 5. common/page-result.ts

```typescript
export class PageResult<T> {
  items: T[];
  total: number;

  constructor(items: T[], total: number) {
    this.items = items;
    this.total = total;
  }
}
```

**字段名 `items`/`total`：** 与 Vben 前端 `usePageResponseSuccess` 的格式一致。

### 6. common/error-code.ts

```typescript
export interface ErrorCode {
  code: number;
  msg: string;
}

export const GlobalErrorCode = {
  SUCCESS: { code: 0, msg: 'success' },
  BAD_REQUEST: { code: -1, msg: '请求参数不正确' },
  UNAUTHORIZED: { code: -1, msg: '账号未登录' },
  FORBIDDEN: { code: -1, msg: '没有该操作权限' },
  NOT_FOUND: { code: -1, msg: '请求不存在' },
  INTERNAL_SERVER_ERROR: { code: -1, msg: '系统异常' },
  // 业务错误码
  SYSTEM_USER_NOT_EXISTS: { code: 1001001, msg: '用户不存在' },
  SYSTEM_USER_PASSWORD_ERROR: { code: 1001002, msg: '用户密码不正确' },
  SYSTEM_USER_DISABLED: { code: 1001003, msg: '用户已被禁用' },
  SYSTEM_ROLE_NOT_EXISTS: { code: 1001020, msg: '角色不存在' },
  SYSTEM_DEPT_NOT_EXISTS: { code: 1001030, msg: '部门不存在' },
} as const;
```

### 7. common/business.exception.ts

```typescript
import { HttpException, HttpStatus } from '@nestjs/common';
import { ErrorCode } from './error-code';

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
```

### 8. auth/auth.service.ts

```typescript
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  signAccessToken(payload: { sub: number; tenantId?: number }): string {
    return this.jwtService.sign(payload);
  }

  signRefreshToken(payload: { sub: number }): string {
    return this.jwtService.sign(payload, { expiresIn: '7d' });
  }

  async verifyToken(token: string): Promise<any> {
    return this.jwtService.verify(token);
  }

  async hashPassword(plain: string): Promise<string> {
    return bcrypt.hash(plain, 10);
  }

  async comparePassword(plain: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plain, hashed);
  }
}
```

### 9. auth/jwt.strategy.ts

```typescript
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

export interface JwtPayload {
  sub: number; // userId
  tenantId?: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get('JWT_SECRET', 'shuduo-secret'),
    });
  }

  async validate(payload: JwtPayload) {
    return { id: payload.sub, tenantId: payload.tenantId };
  }
}
```

### 10. auth/jwt-auth.guard.ts

```typescript
import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any) {
    if (err || !user) {
      throw err || new UnauthorizedException('账号未登录');
    }
    return user;
  }
}
```

### 11. guards/permission.guard.ts

```typescript
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSION_KEY } from '../decorators';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermission = this.reflector.getAllAndOverride<string>(
      PERMISSION_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!requiredPermission) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user) throw new ForbiddenException('未获取到用户信息');

    // 超级管理员跳过
    if (user.id === 1) return true;

    const permissions: string[] = user.permissions || [];
    const has = permissions.some(
      (p) => p === '*:*:*' || p === requiredPermission,
    );
    if (!has) {
      throw new ForbiddenException(`没有权限: ${requiredPermission}`);
    }
    return true;
  }
}
```

### 12. decorators/

```typescript
// public.decorator.ts
import { SetMetadata } from '@nestjs/common';
export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

// permission.decorator.ts
import { SetMetadata } from '@nestjs/common';
export const PERMISSION_KEY = 'permission';
export const RequirePermission = (permission: string) =>
  SetMetadata(PERMISSION_KEY, permission);

// current-user.decorator.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
export const CurrentUser = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return data ? request.user?.[data] : request.user;
  },
);

// api-pager.decorator.ts
import { applyDecorators } from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';
export function ApiPager() {
  return applyDecorators(
    ApiQuery({ name: 'pageNo', required: false, type: Number, example: 1 }),
    ApiQuery({ name: 'pageSize', required: false, type: Number, example: 10 }),
  );
}
```

### 13. interceptors/transform.interceptor.ts

```typescript
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, any> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => ({
        code: 0,
        data,
        error: null,
        message: 'ok',
      })),
    );
  }
}
```

### 14. filters/global-exception.filter.ts

```typescript
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { BusinessException } from '../common';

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
    let status = HttpStatus.OK; // 业务异常返回 200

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
      // 401/403/404 保持原状态码
      if (status >= 400 && status < 500) {
        // 仍然返回 200，由 code 区分
      }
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
```

### 15. interceptors/operate-log.interceptor.ts

```typescript
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { Reflector } from '@nestjs/core';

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

    const request = context.switchToHttp().getRequest();
    const startTime = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          const duration = Date.now() - startTime;
          // TODO: 异步写入 system_operate_log 表
          console.log(
            `[OperateLog] ${logOptions.module}/${logOptions.name} ${duration}ms OK`,
          );
        },
        error: (err) => {
          const duration = Date.now() - startTime;
          console.error(
            `[OperateLog] ${logOptions.module}/${logOptions.name} ${duration}ms ERR: ${err.message}`,
          );
        },
      }),
    );
  }
}
```

### 16. package.json

```json
{
  "name": "@shuduo/core",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "scripts": {
    "build": "tsdown",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@nestjs/common": "catalog:",
    "@nestjs/core": "catalog:",
    "@nestjs/jwt": "^10.2.0",
    "@nestjs/passport": "^10.0.0",
    "@nestjs/swagger": "catalog:",
    "@nestjs/config": "^3.3.0",
    "@mikro-orm/core": "^6.4.0",
    "@mikro-orm/nestjs": "^6.1.0",
    "@mikro-orm/mysql": "^6.4.0",
    "class-validator": "catalog:",
    "class-transformer": "catalog:",
    "passport": "^0.7.0",
    "passport-jwt": "^4.0.0",
    "bcrypt": "^5.1.0",
    "ioredis": "^5.4.0",
    "rxjs": "catalog:",
    "reflect-metadata": "^0.2.0"
  },
  "devDependencies": {
    "@types/passport-jwt": "^4.0.0",
    "@types/bcrypt": "^5.0.0",
    "typescript": "catalog:"
  }
}
```

## 全局注册顺序

在 `app.module.ts` 中：

```typescript
@Module({
  imports: [
    CoreConfigModule, // 1. 配置（最先）
    DatabaseModule, // 2. 数据库
    AuthModule, // 3. 认证
    // ...业务模块
  ],
})
export class AppModule {}

// main.ts 中
app.useGlobalGuards(new JwtAuthGuard(reflector)); // 先认证
app.useGlobalGuards(new PermissionGuard(reflector)); // 再鉴权
app.useGlobalInterceptors(new TransformInterceptor()); // 响应转换
app.useGlobalFilters(new GlobalExceptionFilter()); // 异常兜底
```
