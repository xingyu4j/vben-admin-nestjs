# libs/@core — 内部核心库设计

> 对应 ruoyi 的 yudao-framework starter 体系。每个核心能力独立一个包，统一使用 `@vben-core/server-*` 命名。 **所有依赖版本统一使用 `catalog:` 引用，不写具体版本号。**

## 包结构总览

```
libs/@core/
├── core/                  # @vben-core/server-core
│   └── src/
│       ├── common/        # 响应格式、分页、错误码、业务异常
│       ├── guards/        # 权限守卫
│       ├── decorators/    # 自定义装饰器
│       ├── interceptors/  # 操作日志拦截器
│       └── filters/       # 全局异常过滤器
├── database/              # @vben-core/server-database（多数据库：MySQL + PostgreSQL）
│   └── src/
│       ├── base.entity.ts
│       ├── database.module.ts
│       └── database.interface.ts   # 数据库配置接口
├── redis/                 # @vben-core/server-redis
│   └── src/
│       ├── redis.module.ts
│       └── redis.service.ts
├── auth/                  # @vben-core/server-auth
│   └── src/
│       ├── auth.module.ts
│       ├── auth.service.ts
│       ├── jwt.strategy.ts
│       └── jwt-auth.guard.ts
├── swagger/               # @vben-core/server-swagger
│   └── src/
│       └── setup-swagger.ts
└── storage/               # @vben-core/server-storage（S3 文件存储）
    └── src/
        ├── storage.module.ts
        └── storage.service.ts
```

---

## 1. @vben-core/server-core

**职责：** 通用工具、响应格式、异常体系、权限守卫、装饰器。

### common/common-result.ts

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

### common/page-param.ts

```typescript
export class PageParam {
  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pageNo: number = 1;

  @ApiPropertyOptional({ default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  pageSize: number = 10;
}
```

### common/page-result.ts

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

### common/error-code.ts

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
  SYSTEM_USER_NOT_EXISTS: { code: 1001001, msg: '用户不存在' },
  SYSTEM_USER_PASSWORD_ERROR: { code: 1001002, msg: '用户密码不正确' },
  SYSTEM_USER_DISABLED: { code: 1001003, msg: '用户已被禁用' },
  SYSTEM_ROLE_NOT_EXISTS: { code: 1001020, msg: '角色不存在' },
  SYSTEM_DEPT_NOT_EXISTS: { code: 1001030, msg: '部门不存在' },
} as const;
```

### common/business.exception.ts

```typescript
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

### interceptors/transform.interceptor.ts

```typescript
@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, any> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next
      .handle()
      .pipe(map((data) => ({ code: 0, data, error: null, message: 'ok' })));
  }
}
```

### interceptors/operate-log.interceptor.ts

```typescript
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
        },
        error: () => {
          const duration = Date.now() - startTime;
          // TODO: 记录失败日志
        },
      }),
    );
  }
}
```

### filters/global-exception.filter.ts

```typescript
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
```

### guards/permission.guard.ts

```typescript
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

### decorators/index.ts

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

### package.json

```json
{
  "name": "@vben-core/server-core",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "dependencies": {
    "@nestjs/common": "catalog:",
    "@nestjs/core": "catalog:",
    "class-validator": "catalog:",
    "class-transformer": "catalog:",
    "rxjs": "catalog:",
    "reflect-metadata": "catalog:"
  }
}
```

---

## 2. @vben-core/server-database（多数据库支持）

**职责：** MikroORM 全局模块 + 基础实体，支持 MySQL 和 PostgreSQL 切换。

### database.interface.ts

```typescript
import { MikroOrmModuleOptions } from '@mikro-orm/nestjs';

/** 支持的数据库类型 */
export type DatabaseType = 'mysql' | 'postgresql';

/** 数据库配置 */
export interface DatabaseConfig {
  type: DatabaseType;
  host: string;
  port: number;
  user: string;
  password: string;
  dbName: string;
  debug?: boolean;
  timezone?: string;
  charset?: string;
}
```

### database.module.ts

```typescript
import { Global, Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConfigService } from '@nestjs/config';
import { DatabaseType } from './database.interface';

/**
 * 数据库模块 — 支持 MySQL 和 PostgreSQL
 *
 * 通过环境变量 DB_TYPE 切换数据库类型：
 * - DB_TYPE=mysql（默认）
 * - DB_TYPE=postgresql
 *
 * MikroORM 会根据 type 自动选择对应的驱动：
 * - mysql → @mikro-orm/mysql
 * - postgresql → @mikro-orm/postgresql
 */
@Global()
@Module({
  imports: [
    MikroOrmModule.forRootAsync({
      useFactory: (config: ConfigService) => {
        const dbType = config.get<DatabaseType>('DB_TYPE', 'mysql');

        // 基础配置（两种数据库通用）
        const baseConfig = {
          host: config.get('DB_HOST', 'localhost'),
          user: config.get('DB_USER', 'root'),
          password: config.get('DB_PASS', ''),
          dbName: config.get('DB_NAME', 'vben_admin'),
          entities: ['dist/**/*.entity.js'],
          entitiesTs: ['src/**/*.entity.ts'],
          debug: config.get('DB_DEBUG', 'false') === 'true',
          autoLoadEntities: true,
        };

        // 数据库特定配置
        if (dbType === 'postgresql') {
          return {
            ...baseConfig,
            type: 'postgresql' as const,
            port: config.get<number>('DB_PORT', 5432),
            timezone: config.get('DB_TIMEZONE', '+08:00'),
          };
        }

        // MySQL（默认）
        return {
          ...baseConfig,
          type: 'mysql' as const,
          port: config.get<number>('DB_PORT', 3306),
          timezone: config.get('DB_TIMEZONE', '+08:00'),
          charset: config.get('DB_CHARSET', 'utf8mb4'),
        };
      },
      inject: [ConfigService],
    }),
  ],
})
export class DatabaseModule {}
```

### base.entity.ts

```typescript
import { PrimaryKey, Property } from '@mikro-orm/core';

/**
 * 基础实体 — 所有业务实体继承此类
 *
 * 审计字段兼容 MySQL 和 PostgreSQL：
 * - bigint → MySQL: BIGINT, PostgreSQL: INT8
 * - datetime → MySQL: DATETIME, PostgreSQL: TIMESTAMP
 * - tinyint → MySQL: TINYINT, PostgreSQL: SMALLINT（MikroORM 自动映射）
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

**类型兼容说明：**

| 字段类型 | MySQL | PostgreSQL | MikroORM 统一写法 |
| --- | --- | --- | --- |
| 主键 | `BIGINT AUTO_INCREMENT` | `BIGSERIAL` | `@PrimaryKey({ type: 'bigint', autoincrement: true })` |
| 时间戳 | `DATETIME` | `TIMESTAMP` | `@Property({ type: 'datetime' })` |
| 布尔标志 | `TINYINT` | `SMALLINT` | `@Property({ type: 'tinyint' })` |
| 字符串 | `VARCHAR(n)` | `VARCHAR(n)` | `@Property({ length: n })` |
| 文本 | `TEXT` | `TEXT` | `@Property({ type: 'text' })` |
| JSON | `JSON` | `JSONB` | `@Property({ type: 'json', nullable: true })` |
| 枚举 | `TINYINT` | `SMALLINT` 或 `ENUM` | 建议用 `tinyint` 统一 |

### .env 配置

```env
# 数据库类型：mysql 或 postgresql
DB_TYPE=mysql

# 通用配置
DB_HOST=localhost
DB_PORT=3306          # MySQL: 3306, PostgreSQL: 5432
DB_USER=root          # PostgreSQL 通常用 postgres
DB_PASS=
DB_NAME=vben_admin
DB_DEBUG=false
DB_TIMEZONE=+08:00
DB_CHARSET=utf8mb4    # 仅 MySQL 有效
```

### package.json

```json
{
  "name": "@vben-core/server-database",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "dependencies": {
    "@nestjs/common": "catalog:",
    "@nestjs/config": "catalog:",
    "@mikro-orm/core": "catalog:",
    "@mikro-orm/nestjs": "catalog:",
    "@mikro-orm/mysql": "catalog:",
    "@mikro-orm/postgresql": "catalog:"
  }
}
```

---

## 3. @vben-core/server-redis

**职责：** Redis 连接封装。

### redis.module.ts

```typescript
@Global()
@Module({
  providers: [
    {
      provide: 'REDIS_CLIENT',
      useFactory: (config: ConfigService) =>
        new Redis({
          host: config.get('REDIS_HOST', 'localhost'),
          port: config.get<number>('REDIS_PORT', 6379),
          password: config.get('REDIS_PASSWORD', ''),
          db: config.get<number>('REDIS_DB', 0),
        }),
      inject: [ConfigService],
    },
  ],
  exports: ['REDIS_CLIENT'],
})
export class RedisModule {}
```

### package.json

```json
{
  "name": "@vben-core/server-redis",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "dependencies": {
    "@nestjs/common": "catalog:",
    "@nestjs/config": "catalog:",
    "ioredis": "catalog:"
  }
}
```

---

## 4. @vben-core/server-auth

**职责：** JWT 认证、密码加密、Passport 策略。

### auth.module.ts

```typescript
@Global()
@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      useFactory: (config: ConfigService) => ({
        secret: config.get('JWT_SECRET', 'vben-admin-secret'),
        signOptions: { expiresIn: config.get('JWT_EXPIRES_IN', '7200s') },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [JwtStrategy, AuthService],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}
```

### auth.service.ts

```typescript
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

### jwt.strategy.ts

```typescript
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get('JWT_SECRET', 'vben-admin-secret'),
    });
  }

  async validate(payload: { sub: number; tenantId?: number }) {
    return { id: payload.sub, tenantId: payload.tenantId };
  }
}
```

### jwt-auth.guard.ts

```typescript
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

### package.json

```json
{
  "name": "@vben-core/server-auth",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "dependencies": {
    "@nestjs/common": "catalog:",
    "@nestjs/core": "catalog:",
    "@nestjs/jwt": "catalog:",
    "@nestjs/passport": "catalog:",
    "@nestjs/config": "catalog:",
    "passport": "catalog:",
    "passport-jwt": "catalog:",
    "bcrypt": "catalog:",
    "rxjs": "catalog:"
  },
  "devDependencies": {
    "@types/passport-jwt": "catalog:",
    "@types/bcrypt": "catalog:"
  }
}
```

---

## 5. @vben-core/server-swagger

**职责：** Swagger 文档配置。

### setup-swagger.ts

```typescript
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { INestApplication } from '@nestjs/common';

export function setupSwagger(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('Vben Admin NestJS API')
    .setDescription('Vben Admin NestJS API — NestJS + MikroORM')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/doc', app, document);
}
```

### package.json

```json
{
  "name": "@vben-core/server-swagger",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "dependencies": {
    "@nestjs/swagger": "catalog:"
  }
}
```

---

## 6. @vben-core/server-storage（S3 文件存储）

**职责：** 基于 AWS S3 SDK 的对象存储封装，兼容阿里云 OSS、MinIO 等 S3 兼容服务。

### storage.service.ts

```typescript
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { Readable } from 'stream';

export interface UploadResult {
  key: string;
  url: string;
  size: number;
  mimetype: string;
}

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly publicUrl: string;

  constructor(private readonly config: ConfigService) {
    this.bucket = config.get('S3_BUCKET', 'vben_admin');
    this.publicUrl = config.get('S3_PUBLIC_URL', '');

    this.client = new S3Client({
      region: config.get('S3_REGION', 'us-east-1'),
      endpoint: config.get('S3_ENDPOINT'), // 阿里云 OSS / MinIO 的 endpoint
      forcePathStyle: config.get('S3_FORCE_PATH_STYLE', 'true') === 'true', // MinIO 需要
      credentials: {
        accessKeyId: config.get('S3_ACCESS_KEY', ''),
        secretAccessKey: config.get('S3_SECRET_KEY', ''),
      },
    });
  }

  /**
   * 上传文件
   * @param key 文件路径（如 "avatars/1.jpg"）
   * @param body 文件内容（Buffer 或 Readable）
   * @param mimetype MIME 类型
   */
  async upload(
    key: string,
    body: Buffer | Readable,
    mimetype: string = 'application/octet-stream',
  ): Promise<UploadResult> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: body,
        ContentType: mimetype,
      }),
    );

    const url = this.publicUrl
      ? `${this.publicUrl}/${key}`
      : `${this.config.get('S3_ENDPOINT')}/${this.bucket}/${key}`;

    this.logger.log(`File uploaded: ${key}`);

    return { key, url, size: 0, mimetype };
  }

  /** 下载文件 */
  async download(key: string): Promise<Readable> {
    const result = await this.client.send(
      new GetObjectCommand({ Bucket: this.bucket, Key: key }),
    );
    return result.Body as Readable;
  }

  /** 删除文件 */
  async delete(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
    );
    this.logger.log(`File deleted: ${key}`);
  }

  /** 检查文件是否存在 */
  async exists(key: string): Promise<boolean> {
    try {
      await this.client.send(
        new HeadObjectCommand({ Bucket: this.bucket, Key: key }),
      );
      return true;
    } catch {
      return false;
    }
  }

  /** 获取文件 URL */
  getUrl(key: string): string {
    if (this.publicUrl) {
      return `${this.publicUrl}/${key}`;
    }
    return `${this.config.get('S3_ENDPOINT')}/${this.bucket}/${key}`;
  }
}
```

### storage.module.ts

```typescript
import { Global, Module } from '@nestjs/common';
import { StorageService } from './storage.service';

@Global()
@Module({
  providers: [StorageService],
  exports: [StorageService],
})
export class StorageModule {}
```

### .env 配置

```env
# S3 兼容对象存储（阿里云 OSS / MinIO / AWS S3）
S3_ENDPOINT=http://localhost:9000
S3_REGION=us-east-1
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_BUCKET=vben-admin
S3_FORCE_PATH_STYLE=true
S3_PUBLIC_URL=http://localhost:9000/vben-admin
```

### package.json

```json
{
  "name": "@vben-core/server-storage",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "dependencies": {
    "@nestjs/common": "catalog:",
    "@nestjs/config": "catalog:",
    "@aws-sdk/client-s3": "catalog:"
  }
}
```

---

## libs/server — 服务基座

**职责：** 聚合所有 @core 包，暴露给 apps 使用。apps 只需引入 `@vben/server`。

### src/index.ts

```typescript
export * from '@vben-core/server-core';
export * from '@vben-core/server-database';
export * from '@vben-core/server-redis';
export * from '@vben-core/server-auth';
export * from '@vben-core/server-storage';
export { setupSwagger } from '@vben-core/server-swagger';
```

### src/server.module.ts

```typescript
import { Global, Module } from '@nestjs/common';
import { DatabaseModule } from '@vben-core/server-database';
import { RedisModule } from '@vben-core/server-redis';
import { AuthModule } from '@vben-core/server-auth';
import { StorageModule } from '@vben-core/server-storage';

@Global()
@Module({
  imports: [DatabaseModule, RedisModule, AuthModule, StorageModule],
  exports: [DatabaseModule, RedisModule, AuthModule, StorageModule],
})
export class ServerModule {}
```

### package.json

```json
{
  "name": "@vben/server",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "dependencies": {
    "@vben-core/server-core": "workspace:*",
    "@vben-core/server-database": "workspace:*",
    "@vben-core/server-redis": "workspace:*",
    "@vben-core/server-auth": "workspace:*",
    "@vben-core/server-storage": "workspace:*",
    "@vben-core/server-swagger": "workspace:*"
  }
}
```

---

## 全局注册顺序（main.ts）

```typescript
import {
  ServerModule,
  JwtAuthGuard,
  PermissionGuard,
  TransformInterceptor,
  GlobalExceptionFilter,
  setupSwagger,
} from '@vben/server';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const reflector = app.get(Reflector);

  app.setGlobalPrefix('api');
  app.enableCors();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalGuards(new JwtAuthGuard(reflector));
  app.useGlobalGuards(new PermissionGuard(reflector));
  app.useGlobalInterceptors(new TransformInterceptor());
  app.useGlobalFilters(new GlobalExceptionFilter());
  setupSwagger(app);

  await app.listen(3000);
}
```

---

## 对应关系（ruoyi → NestJS）

| ruoyi (Java) | @vben-core (NestJS) | 说明 |
| --- | --- | --- |
| yudao-common | @vben-core/server-core | 响应格式、异常、工具 |
| yudao-spring-boot-starter-mybatis | @vben-core/server-database | ORM 封装（MySQL + PG） |
| yudao-spring-boot-starter-redis | @vben-core/server-redis | Redis 封装 |
| yudao-spring-boot-starter-security | @vben-core/server-auth | 认证核心 |
| yudao-spring-boot-starter-web | @vben-core/server-core | Web 基建 |
| 文件上传（OSS SDK） | @vben-core/server-storage | S3 对象存储 |
| Swagger 配置 | @vben-core/server-swagger | API 文档 |
| CommonResult | CommonResult | 统一响应 |
| BaseDO | BaseEntity | 审计字段 |
| PageParam | PageParam | 分页参数 |
| ServiceException | BusinessException | 业务异常 |
| @PreAuthorize | @RequirePermission | 权限校验 |
| SecurityFrameworkUtils | @CurrentUser | 获取当前用户 |
| JwtTokenProvider | AuthService | JWT 签发/验证 |
