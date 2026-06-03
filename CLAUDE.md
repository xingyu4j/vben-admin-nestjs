# Vben Admin NestJS — NestJS 全栈管理系统

## 项目概述

基于 Vben Admin v5.7.x 的全栈管理系统，后端使用 NestJS + MikroORM，前端使用 `web-antdv-next`（Ant Design Vue Next）。从 ruoyi-vue-pro (Java) 完全迁移到 TypeScript 全栈。

## 技术栈

**前端（不动）：**

- Vue 3 + TypeScript + Vite
- Ant Design Vue Next（antdv-next）
- Vben Admin 框架
- pnpm monorepo + Turborepo

**后端（新增）：**

- NestJS 11.x
- MikroORM 6.x（MySQL / PostgreSQL 双数据库支持）
- @nestjs/passport + @nestjs/jwt（认证）
- class-validator + class-transformer（校验）
- @nestjs/swagger（API 文档）
- nestjs-pino（日志）
- ioredis（Redis）
- @aws-sdk/client-s3（S3 文件存储）

## 目录结构

```
vben-admin-nestjs/
├── apps/
│   ├── web-antdv-next/        # 主力前端
│   ├── backend-mock/          # Mock 服务 — 不要修改
│   └── backend-service/       # ← NestJS 后端（你主要工作的目录）
│       ├── src/
│       │   ├── main.ts
│       │   ├── app.module.ts
│       │   └── modules/
│       │       ├── auth/      # 认证模块
│       │       ├── system/    # 系统管理模块
│       │       └── infra/     # 基础设施模块
│       ├── database/
│       ├── package.json
│       └── .env
├── libs/                      # 后端共享库
│   ├── @core/                 # 内部核心 — apps 不能直接引用
│   │   ├── core/              # @vben-core/server-core
│   │   ├── database/          # @vben-core/server-database
│   │   ├── redis/             # @vben-core/server-redis
│   │   ├── auth/              # @vben-core/server-auth
│   │   ├── swagger/           # @vben-core/server-swagger
│   │   └── storage/           # @vben-core/server-storage（S3 文件存储）
│   ├── server/                # @vben/server — apps 引用这个
│   └── types/                 # @vben/server-types — API 类型
├── packages/                  # 前端共享包 — 不要修改
├── prd/                       # 需求文档
└── pnpm-workspace.yaml
```

## 包依赖规则

```
apps/backend-service → @vben/server, @vben/server-types
libs/server → @vben-core/server-core, server-database, server-redis, server-auth, server-swagger
libs/@core/* → 仅被 libs/ 内部引用
apps/ 下不能引用 @vben-core/server-*（内部包）
```

## 核心约定

### 响应格式

```json
{ "code": 0, "data": <any>, "error": null, "message": "ok" }       // 成功
{ "code": 0, "data": { "items": [...], "total": 100 }, ... }       // 分页
{ "code": -1, "data": null, "error": "...", "message": "..." }     // 错误
```

### 字段命名（以数据库为准，前端适配后端）

| 字段         | 规则                                           |
| ------------ | ---------------------------------------------- |
| `id`         | **number** 类型（不做 string 转换）            |
| `parent_id`  | 后端返回 `parentId`（驼峰），**不叫 pid**      |
| `permission` | 权限标识字段，**不叫 authCode**                |
| `status`     | **0=启用, 1=禁用**（不做反转，前端适配）       |
| `type`       | 数字：0=目录, 1=菜单, 2=按钮（前端用字典映射） |

### 认证流程

```
POST /api/auth/login → { accessToken }
GET  /api/user/info  → UserInfo（userId 是 number）
GET  /api/auth/codes → string[] 权限码
POST /api/auth/refresh → 新 accessToken
POST /api/auth/logout → 清除 session
```

### 数据库约定

- 表名：`system_user`, `system_role`, `system_menu`, `system_dept` 等
- 主键：`id` (bigint, autoincrement)
- 审计字段：`create_time`, `update_time`, `create_by`, `update_by`, `deleted`
- 状态字段：`status` (0=启用, 1=禁用)
- 软删除：`deleted` (0=正常, 1=已删除)

## PRD 文档

- `prd/00-overview.md` — 项目总览、架构、包结构、响应格式
- `prd/01-framework.md` — libs/@core 5 个核心包详细设计
- `prd/02-system-module.md` — system + infra 模块详细设计
- `prd/03-monorepo-integration.md` — monorepo 集成配置

## 常用命令

```bash
pnpm install                    # 安装依赖
pnpm dev:service                # 启动后端
pnpm dev:antdv-next             # 启动前端
pnpm build:service              # 构建后端
```
