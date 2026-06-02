# Monorepo 集成配置

> 将 NestJS 后端集成到 vben-admin-nestjs monorepo 的具体配置变更。

## 1. pnpm-workspace.yaml 变更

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
  - libs/@core/* # ← 新增：后端内部核心
  - libs/* # ← 新增：后端公共服务
  - apps/*
  - scripts/*
  - docs
  - playground
```

## 2. turbo.json 变更

在 `tasks` 中新增：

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
  "@vben/server#build": { "dependsOn": ["^build"], "outputs": ["dist/**"] }
}
```

## 3. package.json scripts 变更

```json
{
  "scripts": {
    "dev:service": "pnpm -F @vben/backend-service run dev",
    "build:service": "pnpm run build --filter=@vben/backend-service",
    "dev:antdv-next": "pnpm -F @vben/web-antdv-next run dev"
  }
}
```

## 4. .gitignore 变更

```gitignore
# NestJS
apps/backend-service/dist/
apps/backend-service/.nest/
libs/*/dist/
libs/@core/*/dist/
```

## 5. apps/backend-service/.env

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=
DB_NAME=shuduo
DB_DEBUG=false

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT
JWT_SECRET=shuduo-secret-change-me
JWT_EXPIRES_IN=7200s

# App
PORT=3000
```

## 6. 前端 Vite Proxy 配置

```typescript
// apps/web-antdv-next/vite.config.mts
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
```

## 7. 目录创建清单

```bash
# libs/@core 内部核心包
mkdir -p libs/@core/core/src/{common,guards,decorators,interceptors,filters}
mkdir -p libs/@core/database/src
mkdir -p libs/@core/redis/src
mkdir -p libs/@core/auth/src
mkdir -p libs/@core/swagger/src

# libs 公共服务包
mkdir -p libs/server/src
mkdir -p libs/types/src

# apps/backend-service
mkdir -p apps/backend-service/src/modules/{auth,system/{user,role,menu,dept,dict,config,notice,log},infra/file}
mkdir -p apps/backend-service/database/{migrations,seeds}
```

## 8. 开发命令

```bash
# 安装依赖
pnpm install

# 启动后端
pnpm dev:service

# 启动前端（antdv-next）
pnpm dev:antdv-next

# 构建后端
pnpm build:service
```
