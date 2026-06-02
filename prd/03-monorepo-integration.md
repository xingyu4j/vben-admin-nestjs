# Monorepo 集成配置

> 所有依赖版本统一在 pnpm-workspace.yaml 的 `catalog:` 中管理，子包通过 `catalog:` 引用。

## 1. pnpm-workspace.yaml — packages 变更

```yaml
packages:
  - internal/*
  - internal/lint-configs/*
  - packages/*
  - packages/@core/base/*
  - packages/@core/ui-kit/*
  - packages/@core/forward/*
  - packages/@core/*
  - packages/effects/*
  - packages/business/*
  - libs/@core/* # ← 新增
  - libs/* # ← 新增
  - apps/*
  - scripts/*
  - docs
  - playground
```

## 2. pnpm-workspace.yaml — catalog 新增后端依赖

在现有 `catalog:` 段落中追加以下内容：

```yaml
catalog:
  # ===== 现有前端依赖（不动） =====
  # ... 已有内容保持不变 ...

  # ===== 新增：后端 NestJS 核心 =====
  '@nestjs/common': ^11.1.24
  '@nestjs/core': ^11.1.24
  '@nestjs/platform-express': ^11.1.24
  '@nestjs/jwt': ^11.0.2
  '@nestjs/passport': ^11.0.5
  '@nestjs/swagger': ^11.4.4
  '@nestjs/config': ^4.0.4
  '@nestjs/schedule': ^6.1.3
  '@nestjs/terminus': ^11.1.1
  '@nestjs/cache-manager': ^3.1.2

  # ===== 新增：后端 ORM（多数据库） =====
  '@mikro-orm/core': ^6.4.14
  '@mikro-orm/nestjs': ^6.1.1
  '@mikro-orm/mysql': ^6.4.14
  '@mikro-orm/postgresql': ^6.4.14

  # ===== 新增：后端认证/安全 =====
  passport: ^0.7.0
  passport-jwt: ^4.0.1
  bcrypt: ^6.0.0

  # ===== 新增：后端文件存储 =====
  '@aws-sdk/client-s3': ^3.800.0

  # ===== 新增：后端基础设施 =====
  ioredis: ^5.11.0
  nestjs-pino: ^4.6.1
  pino: ^10.3.1
  pino-pretty: ^13.1.3

  # ===== 新增：后端工具 =====
  class-validator: ^0.15.1
  class-transformer: ^0.5.1
  reflect-metadata: ^0.2.2
  rxjs: ^7.8.2

  # ===== 新增：后端类型 =====
  '@types/passport-jwt': ^4.0.1
  '@types/bcrypt': ^6.0.0
  '@types/multer': ^2.1.0

  # ===== 新增：NestJS CLI =====
  '@nestjs/cli': ^11.0.21
  '@nestjs/schematics': ^11.1.0
```

## 3. turbo.json 变更

```json
{
  "@vben/backend-service#build": {
    "dependsOn": ["^build"],
    "outputs": ["dist/**"]
  },
  "@vben/backend-service#dev": {
    "dependsOn": [],
    "cache": false,
    "persistent": true
  },
  "@vben-core/server-core#build": {
    "dependsOn": ["^build"],
    "outputs": ["dist/**"]
  },
  "@vben-core/server-database#build": {
    "dependsOn": ["^build"],
    "outputs": ["dist/**"]
  },
  "@vben-core/server-redis#build": {
    "dependsOn": ["^build"],
    "outputs": ["dist/**"]
  },
  "@vben-core/server-auth#build": {
    "dependsOn": ["^build"],
    "outputs": ["dist/**"]
  },
  "@vben-core/server-swagger#build": {
    "dependsOn": ["^build"],
    "outputs": ["dist/**"]
  },
  "@vben-core/server-storage#build": {
    "dependsOn": ["^build"],
    "outputs": ["dist/**"]
  },
  "@vben/server#build": { "dependsOn": ["^build"], "outputs": ["dist/**"] }
}
```

## 4. package.json scripts 变更

```json
{
  "scripts": {
    "dev:service": "pnpm -F @vben/backend-service run dev",
    "build:service": "pnpm run build --filter=@vben/backend-service",
    "dev:antdv-next": "pnpm -F @vben/web-antdv-next run dev"
  }
}
```

## 5. .gitignore 变更

```gitignore
# NestJS
apps/backend-service/dist/
apps/backend-service/.nest/
libs/*/dist/
libs/@core/*/dist/
```

## 6. apps/backend-service/.env

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=
DB_NAME=vben_admin
DB_DEBUG=false

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=*** JWT
JWT_SECRET=vben-admin...n
# App
PORT=3000
```

## 7. 前端 Vite Proxy

```typescript
// apps/web-antdv-next/vite.config.mts
export default defineConfig({
  server: {
    proxy: {
      '/api': { target: 'http://localhost:3000', changeOrigin: true },
    },
  },
});
```

## 8. 目录创建清单

```bash
mkdir -p libs/@core/core/src/{common,guards,decorators,interceptors,filters}
mkdir -p libs/@core/database/src
mkdir -p libs/@core/redis/src
mkdir -p libs/@core/auth/src
mkdir -p libs/@core/swagger/src
mkdir -p libs/@core/storage/src
mkdir -p libs/server/src
mkdir -p libs/types/src
mkdir -p apps/backend-service/src/modules/{auth,system/{user,role,menu,dept,dict,config,notice,log},infra/file}
mkdir -p apps/backend-service/database/{migrations,seeds}
```

## 9. 各包 package.json 中的依赖引用规范

**所有子包的依赖版本必须使用 `catalog:` 引用，不写具体版本号。**

示例：

```json
{
  "dependencies": {
    "@nestjs/common": "catalog:",
    "@nestjs/core": "catalog:",
    "@mikro-orm/core": "catalog:",
    "@mikro-orm/nestjs": "catalog:",
    "@mikro-orm/mysql": "catalog:",
    "class-validator": "catalog:",
    "class-transformer": "catalog:",
    "rxjs": "catalog:",
    "reflect-metadata": "catalog:"
  },
  "devDependencies": {
    "@types/bcrypt": "catalog:",
    "@types/passport-jwt": "catalog:",
    "typescript": "catalog:"
  }
}
```

**workspace 内部包使用 `workspace:*`：**

```json
{
  "dependencies": {
    "@vben-core/server-core": "workspace:*",
    "@vben-core/server-database": "workspace:*"
  }
}
```

## 10. 开发命令

```bash
pnpm install
pnpm dev:service
pnpm dev:antdv-next
pnpm build:service
```
