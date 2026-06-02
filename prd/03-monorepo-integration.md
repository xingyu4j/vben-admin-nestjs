# Monorepo 集成配置

> 将 NestJS 后端集成到 vben-admin-nestjs monorepo 的具体配置变更。

## 1. pnpm-workspace.yaml 变更

在现有配置中新增 `libs/*`：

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
  - libs/* # ← 新增：后端共享库
  - apps/*
  - scripts/*
  - docs
  - playground
```

## 2. turbo.json 变更

在 `tasks` 中新增后端任务：

```json
{
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": [
        "dist/**",
        "dist.zip",
        ".vitepress/dist.zip",
        ".vitepress/dist/**"
      ]
    },
    "preview": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "build:analyze": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "@vben/backend-mock#build": {
      "dependsOn": ["^build"],
      "outputs": [".nitro/**", ".output/**"]
    },
    "@vben/backend-api#build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "@vben/backend-api#dev": {
      "dependsOn": [],
      "cache": false,
      "persistent": true
    },
    "@shuduo/core#build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "@shuduo/shared#build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "@shuduo/api-types#build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "test:e2e": {},
    "dev": {
      "dependsOn": [],
      "outputs": [],
      "cache": false,
      "persistent": true
    },
    "typecheck": {
      "outputs": []
    }
  }
}
```

## 3. package.json scripts 变更

在根目录 `package.json` 的 `scripts` 中新增：

```json
{
  "scripts": {
    "dev:api": "pnpm -F @vben/backend-api run dev",
    "build:api": "pnpm run build --filter=@vben/backend-api",
    "dev:all": "turbo-run dev"
  }
}
```

## 4. .gitignore 变更

新增：

```gitignore
# NestJS
apps/backend-api/dist/
apps/backend-api/.nest/
libs/*/dist/
```

## 5. apps/backend-api/.env

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=
DB_NAME=shuduo
DB_DEBUG=false

# JWT
JWT_SECRET=shuduo-...n
JWT_EXPIRES_IN=7200s

# App
PORT=3000
```

## 6. 前端 Vite Proxy 配置

开发模式下，前端通过 proxy 转发 API 请求到 NestJS：

```typescript
// apps/web-antd/vite.config.mts（开发时修改）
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

**或者** 通过环境变量控制：

```env
# apps/web-antd/.env.development
VITE_GLOB_API_URL=http://localhost:3000/api
```

## 7. 开发命令

```bash
# 启动后端（终端 1）
pnpm dev:api

# 启动前端（终端 2）
pnpm dev:antd

# 一起启动
pnpm dev:all
```

## 8. 目录创建清单

开发前需要创建以下目录：

```
mkdir -p libs/core/src/{database,common,auth,guards,decorators,interceptors,filters,config}
mkdir -p libs/shared/src/{dto,vo,utils,enums}
mkdir -p libs/types/src/{api,enums}
mkdir -p apps/backend-api/src/modules/{auth,system/{user,role,menu,dept,dict,config,notice,log}}
mkdir -p apps/backend-api/database/{migrations,seeds}
```
