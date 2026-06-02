# Shuduo Admin — NestJS 全栈管理系统

## 项目概述

基于 Vben Admin v5.8.x 的全栈管理系统，后端使用 NestJS + MikroORM，前端使用 `web-antdv-next`（Ant Design Vue Next）。从 ruoyi-vue-pro (Java) 完全迁移到 TypeScript 全栈。

## 技术栈

**前端（不动）：**

- Vue 3 + TypeScript + Vite
- Ant Design Vue Next（antdv-next）
- Vben Admin 框架
- pnpm monorepo + Turborepo

**后端（新增）：**

- NestJS 10.x
- MikroORM 6.x（MySQL）
- @nestjs/passport + @nestjs/jwt（认证）
- class-validator + class-transformer（校验）
- @nestjs/swagger（API 文档）
- nestjs-pino（日志）
- ioredis（Redis）

## 目录结构

```
vben-admin-nestjs/
├── apps/
│   ├── web-antdv-next/        # 主力前端（Ant Design Vue Next）
│   ├── web-antd/              # 前端（保留）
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
│       ├── nest-cli.json
│       ├── tsconfig.json
│       └── .env
├── libs/                      # 后端共享库
│   ├── @core/                 # 内部核心 — apps 不能直接引用
│   │   ├── core/              # @shuduo-core/core — 通用工具/异常/响应/守卫
│   │   ├── database/          # @shuduo-core/database — MikroORM 封装
│   │   ├── redis/             # @shuduo-core/redis — Redis 封装
│   │   ├── auth/              # @shuduo-core/auth — 认证核心
│   │   └── swagger/           # @shuduo-core/swagger — Swagger 配置
│   ├── server/                # @shuduo/server — 服务基座（聚合 @core，apps 引用这个）
│   └── types/                 # @shuduo/types — API 类型契约
├── packages/                  # 前端共享包 — 不要修改
├── prd/                       # 需求文档 — 参考用
└── pnpm-workspace.yaml
```

## 包依赖规则

```
apps/backend-service → @shuduo/server, @shuduo/types
libs/server → @shuduo-core/core, @shuduo-core/database, @shuduo-core/redis, @shuduo-core/auth, @shuduo-core/swagger
libs/@core/* → 仅被 libs/ 内部引用

apps/ 下不能引用 @shuduo-core/*（内部包）
```

## 核心约定

### 响应格式（必须严格遵守）

```json
// 成功
{ "code": 0, "data": <any>, "error": null, "message": "ok" }

// 分页
{ "code": 0, "data": { "items": [...], "total": 100 }, "error": null, "message": "ok" }

// 错误
{ "code": -1, "data": null, "error": "详细错误", "message": "用户可见消息" }
```

### 菜单数据关键差异

| 字段 | ruoyi (Java) | Vben (前端) | 转换 |
| --- | --- | --- | --- |
| `status` | 0=启用, 1=禁用 | 1=启用, 0=禁用 | **必须反转** |
| `type` | 0=目录, 1=菜单, 2=按钮 | `catalog`, `menu`, `button` | 字符串映射 |
| `permission` | 权限标识字段 | `authCode` | 字段名不同 |
| `parent_id` | 数据库字段名 | `pid` | 字段名不同 |
| `id` | number | **string** | 类型不同 |

### 认证流程

```
POST /api/auth/login → { accessToken }
GET  /api/user/info  → UserInfo（userId 是 string 类型）
GET  /api/auth/codes → string[] 权限码
POST /api/auth/refresh → 新 accessToken
POST /api/auth/logout → 清除 session
```

### UserInfo 返回格式

```typescript
{
  userId: string,      // 注意是 string 类型
  username: string,
  realName: string,
  avatar: string,
  roles: string[],     // ["super", "admin"] — 角色 code 数组
  desc: string,
  homePath: string,
}
```

### 数据库约定

- 表名：`system_user`, `system_role`, `system_menu`, `system_dept` 等
- 主键：`id` (bigint, autoincrement)
- 审计字段：`create_time`, `update_time`, `create_by`, `update_by`, `deleted`
- 状态字段：`status` (0=启用, 1=禁用)
- 软删除：`deleted` (0=正常, 1=已删除)

## 开发流程

### 新增模块步骤

1. 在 `apps/backend-service/src/modules/` 下创建模块目录
2. 创建 Entity（继承 `BaseEntity`，从 `@shuduo-core/database` 导入）
3. 创建 DTO（使用 class-validator 校验）
4. 创建 Service（注入 EntityManager）
5. 创建 Controller（添加 Swagger 装饰器 + 权限装饰器）
6. 创建 Module（导入到 app.module.ts）

### 代码风格

- TypeScript 严格模式
- Entity 使用 MikroORM 装饰器
- Controller 使用 NestJS + Swagger 装饰器
- DTO 使用 class-validator 装饰器
- 所有接口必须有 Swagger 文档
- 权限码格式：`Module:Entity:Action`，如 `System:User:Create`

## PRD 文档

详细需求文档在 `prd/` 目录下：

- `prd/00-overview.md` — 项目总览、架构、包结构、响应格式、认证流程、菜单格式
- `prd/01-framework.md` — libs/@core 5 个核心包 + libs/server 服务基座详细设计
- `prd/02-system-module.md` — system + infra 模块详细设计（9 个子模块）
- `prd/03-monorepo-integration.md` — monorepo 集成配置

**开发前务必先阅读对应的 PRD 文档。**

## 常用命令

```bash
# 安装依赖
pnpm install

# 启动后端
pnpm dev:service

# 启动前端（antdv-next）
pnpm dev:antdv-next

# 构建后端
pnpm build:service

# 类型检查
pnpm -F @vben/backend-service run typecheck

# 数据库迁移
cd apps/backend-service && npx mikro-orm migration:create
cd apps/backend-service && npx mikro-orm migration:up
```
