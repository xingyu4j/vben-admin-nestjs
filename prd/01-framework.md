# libs/@core — 内部核心库设计

> 对应 ruoyi 的 yudao-framework starter 体系。每个核心能力独立一个包，参考 packages/@core 的组织方式。

## 包结构总览

```
libs/@core/
├── core/                  # @shuduo-core/core
│   └── src/
│       ├── common/        # 响应格式、分页、错误码、业务异常
│       ├── guards/        # 权限守卫
│       ├── decorators/    # 自定义装饰器
│       ├── interceptors/  # 操作日志拦截器
│       └── filters/       # 全局异常过滤器
├── database/              # @shuduo-core/database
│   └── src/
│       ├── base.entity.ts # 基础实体（审计字段）
│       └── database.module.ts
├── redis/                 # @shuduo-core/redis
│   └── src/
│       ├── redis.module.ts
│       └── redis.service.ts
├── auth/                  # @shuduo-core/auth
│   └── src/
│       ├── auth.module.ts
│       ├── auth.service.ts
│       ├── jwt.strategy.ts
│       └── jwt-auth.guard.ts
└── swagger/               # @shuduo-core/swagger
    └── src/
        └── swagger.module.ts
```

## 1. @shuduo-core/core

**职责：** 通用工具、响应格式、异常体系、权限守卫、装饰器。

### 目录结构

```
libs/@core/core/src/
├── index.ts
├── common/
│   ├── index.ts
│   ├── common-result.ts       # 统一响应包装
│   ├── page-param.ts          # 分页参数
│   ├── page-result.ts         # 分页结果
│   ├── error-code.ts          # 错误码定义
│   └── business.exception.ts  # 业务异常
├── guards/
│   ├── index.ts
│   └── permission.guard.ts    # 权限校验守卫
├── decorators/
│   ├── index.ts
│   ├── public.decorator.ts    # 跳过认证
│   ├── permission.decorator.ts # 权限标记
│   ├── current-user.decorator.ts # 获取当前用户
│   └── api-pager.decorator.ts # Swagger 分页参数
├── interceptors/
│   ├── index.ts
│   ├── transform.interceptor.ts  # 响应格式转换
│   └── operate-log.interceptor.ts # 操作日志
└── filters/
    ├── index.ts
    └── global-exception.filter.ts # 全局异常处理
```

### common-result.ts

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

### page-param.ts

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

### page-result.ts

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

### error-code.ts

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

### business.exception.ts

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

### transform.interceptor.ts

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

### global-exception.filter.ts

```typescript
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    // BusinessException → code, message
    // HttpException → 映射为 code -1
    // 其他异常 → code -1, message '系统异常'
    // 所有响应格式: { code, data: null, error, message }
  }
}
```

### permission.guard.ts

```typescript
@Injectable()
export class PermissionGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    // 从 @RequirePermission 装饰器读取权限字符串
    // 超级管理员（id=1）跳过
    // 检查 user.permissions 数组
  }
}
```

### decorators

```typescript
// @Public() — 跳过 JWT 认证
// @RequirePermission('system:user:list') — 权限校验
// @CurrentUser() user: LoginUser — 获取当前用户
// @ApiPager() — Swagger 分页参数
```

### package.json

```json
{
  "name": "@shuduo-core/core",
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
    "reflect-metadata": "^0.2.0"
  }
}
```

---

## 2. @shuduo-core/database

**职责：** MikroORM 全局模块 + 基础实体。

### base.entity.ts

```typescript
import { PrimaryKey, Property } from '@mikro-orm/core';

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

### database.module.ts

```typescript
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

### package.json

```json
{
  "name": "@shuduo-core/database",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "dependencies": {
    "@nestjs/common": "catalog:",
    "@nestjs/config": "^3.3.0",
    "@mikro-orm/core": "^6.4.0",
    "@mikro-orm/nestjs": "^6.1.0",
    "@mikro-orm/mysql": "^6.4.0"
  }
}
```

---

## 3. @shuduo-core/redis

**职责：** Redis 连接封装，供缓存、分布式锁等使用。

### redis.module.ts

```typescript
@Global()
@Module({
  providers: [
    {
      provide: 'REDIS_CLIENT',
      useFactory: (config: ConfigService) => {
        return new Redis({
          host: config.get('REDIS_HOST', 'localhost'),
          port: config.get<number>('REDIS_PORT', 6379),
          password: config.get('REDIS_PASSWORD', ''),
          db: config.get<number>('REDIS_DB', 0),
        });
      },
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
  "name": "@shuduo-core/redis",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "dependencies": {
    "@nestjs/common": "catalog:",
    "@nestjs/config": "^3.3.0",
    "ioredis": "^5.4.0"
  }
}
```

---

## 4. @shuduo-core/auth

**职责：** JWT 认证、密码加密、Passport 策略。

### auth.module.ts

```typescript
@Global()
@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      useFactory: (config: ConfigService) => ({
        secret: config.get('JWT_SECRET', 'shuduo-secret'),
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

  signAccessToken(payload: { sub: number; tenantId?: number }): string { ... }
  signRefreshToken(payload: { sub: number }): string { ... }
  async verifyToken(token: string): Promise<any> { ... }
  async hashPassword(plain: string): Promise<string> { ... }
  async comparePassword(plain: string, hashed: string): Promise<boolean> { ... }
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
      secretOrKey: config.get('JWT_SECRET', 'shuduo-secret'),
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
  constructor(private reflector: Reflector) { super(); }
  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [...]);
    if (isPublic) return true;
    return super.canActivate(context);
  }
  handleRequest(err: any, user: any) {
    if (err || !user) throw err || new UnauthorizedException('账号未登录');
    return user;
  }
}
```

### package.json

```json
{
  "name": "@shuduo-core/auth",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "dependencies": {
    "@nestjs/common": "catalog:",
    "@nestjs/core": "catalog:",
    "@nestjs/jwt": "^10.2.0",
    "@nestjs/passport": "^10.0.0",
    "@nestjs/config": "^3.3.0",
    "passport": "^0.7.0",
    "passport-jwt": "^4.0.0",
    "bcrypt": "^5.1.0",
    "rxjs": "catalog:"
  },
  "devDependencies": {
    "@types/passport-jwt": "^4.0.0",
    "@types/bcrypt": "^5.0.0"
  }
}
```

---

## 5. @shuduo-core/swagger

**职责：** Swagger 文档配置。

### swagger.module.ts

```typescript
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { INestApplication } from '@nestjs/common';

export function setupSwagger(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('数舵管理系统 API')
    .setDescription('Shuduo Admin API — NestJS + MikroORM')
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
  "name": "@shuduo-core/swagger",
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

## libs/server — 服务基座

**职责：** 聚合所有 @core 包，暴露给 apps 使用。apps 只需引入 `@shuduo/server`。

### src/index.ts

```typescript
// 重新导出所有 @core 包的内容
export * from '@shuduo-core/core';
export * from '@shuduo-core/database';
export * from '@shuduo-core/redis';
export * from '@shuduo-core/auth';
export { setupSwagger } from '@shuduo-core/swagger';
```

### src/server.module.ts

```typescript
import { Global, Module } from '@nestjs/common';
import { DatabaseModule } from '@shuduo-core/database';
import { RedisModule } from '@shuduo-core/redis';
import { AuthModule } from '@shuduo-core/auth';

@Global()
@Module({
  imports: [DatabaseModule, RedisModule, AuthModule],
  exports: [DatabaseModule, RedisModule, AuthModule],
})
export class ServerModule {}
```

### package.json

```json
{
  "name": "@shuduo/server",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "dependencies": {
    "@shuduo-core/core": "workspace:*",
    "@shuduo-core/database": "workspace:*",
    "@shuduo-core/redis": "workspace:*",
    "@shuduo-core/auth": "workspace:*",
    "@shuduo-core/swagger": "workspace:*"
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
} from '@shuduo/server';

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

| ruoyi (Java) | @shuduo-core (NestJS) | 说明 |
| --- | --- | --- |
| yudao-common | @shuduo-core/core | 响应格式、异常、工具 |
| yudao-spring-boot-starter-mybatis | @shuduo-core/database | ORM 封装 |
| yudao-spring-boot-starter-redis | @shuduo-core/redis | Redis 封装 |
| yudao-spring-boot-starter-security | @shuduo-core/auth | 认证核心 |
| yudao-spring-boot-starter-web | @shuduo-core/core (interceptors/filters) | Web 基建 |
| Swagger 配置 | @shuduo-core/swagger | API 文档 |
| CommonResult | CommonResult | 统一响应 |
| BaseDO | BaseEntity | 审计字段 |
| PageParam | PageParam | 分页参数 |
| ServiceException | BusinessException | 业务异常 |
| @PreAuthorize | @RequirePermission | 权限校验 |
| SecurityFrameworkUtils | @CurrentUser | 获取当前用户 |
| JwtTokenProvider | AuthService | JWT 签发/验证 |
