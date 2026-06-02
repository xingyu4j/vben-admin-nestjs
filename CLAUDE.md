# Shuduo Admin — NestJS 全栈管理系统

## 项目概述

基于 Vben Admin v5.8.x 的全栈管理系统，后端使用 NestJS + MikroORM，前端使用 Vue 3 + Ant Design Vue。从 ruoyi-vue-pro (Java) 完全迁移到 TypeScript 全栈。

## 技术栈

**前端（不动）：**

- Vue 3 + TypeScript + Vite
- Ant Design Vue
- Vben Admin 框架
- pnpm monorepo + Turborepo

**后端（新增）：**

- NestJS 10.x
- MikroORM 6.x（MySQL）
- @nestjs/passport + @nestjs/jwt（认证）
- class-validator + class-transformer（校验）
- @nestjs/swagger（API 文档）
- nestjs-pino（日志）

## 目录结构

```
vben-admin-nestjs/
├── apps/
│   ├── web-antd/              # 前端（Ant Design Vue）— 不要修改
│   ├── backend-mock/          # Mock 服务 — 不要修改
│   └── backend-api/           # ← NestJS 后端（你主要工作的目录）
│       ├── src/
│       │   ├── main.ts
│       │   ├── app.module.ts
│       │   └── modules/
│       │       ├── auth/      # 认证模块
│       │       └── system/    # 系统管理模块
│       ├── database/
│       ├── package.json
│       ├── nest-cli.json
│       ├── tsconfig.json
│       └── .env
├── libs/                      # 后端共享库
│   ├── core/                  # @shuduo/core — 框架核心
│   ├── shared/                # @shuduo/shared — 跨模块共享
│   └── types/                 # @shuduo/api-types — API 类型
├── packages/                  # 前端共享包 — 不要修改
├── prd/                       # 需求文档 — 参考用
└── pnpm-workspace.yaml
```

## 核心约定

### 响应格式（必须严格遵守）

Vben 前端硬编码了响应解析逻辑，后端必须返回以下格式：

```json
// 成功
{ "code": 0, "data": <any>, "error": null, "message": "ok" }

// 分页
{ "code": 0, "data": { "items": [...], "total": 100 }, "error": null, "message": "ok" }

// 错误
{ "code": -1, "data": null, "error": "详细错误", "message": "用户可见消息" }
```

**注意：** `code` 字段用 `0` 表示成功，`-1` 或正数业务错误码表示失败。

### 认证流程

```
POST /api/auth/login → { accessToken }
GET  /api/user/info  → UserInfo（必须包含 userId, username, realName, avatar, roles）
GET  /api/auth/codes → string[] 权限码
POST /api/auth/refresh → 新 accessToken
POST /api/auth/logout → 清除 session
```

### UserInfo 返回格式（Vben 类型约束）

```typescript
{
  userId: string,      // 注意是 string 类型
  username: string,
  realName: string,
  avatar: string,
  roles: string[],     // ["super", "admin"]
  desc: string,
  homePath: string,
}
```

### 菜单路由格式

```typescript
{
  id: number,
  name: string,           // 路由名称
  path: string,           // 路由路径
  component: string,      // 组件路径（字符串）
  type: 'catalog' | 'menu' | 'button',
  status: 0 | 1,          // 0=启用 1=禁用
  meta: { icon, title, order, ... },
  children?: [...],
}
```

### 数据库约定

- 表名：`system_user`, `system_role`, `system_menu` 等
- 主键：`id` (bigint, autoincrement)
- 审计字段：`create_time`, `update_time`, `create_by`, `update_by`, `deleted`
- 状态字段：`status` (0=启用, 1=禁用) — **注意：不是 1=启用**
- 软删除：`deleted` (0=正常, 1=已删除)

## 开发流程

### 新增模块步骤

1. 在 `apps/backend-api/src/modules/` 下创建模块目录
2. 创建 Entity（继承 `BaseEntity`）
3. 创建 DTO（使用 class-validator 校验）
4. 创建 Service（注入 EntityManager 或 Repository）
5. 创建 Controller（添加 Swagger 装饰器 + 权限装饰器）
6. 创建 Module（导入到 app.module.ts）
7. 在 `database/migrations/` 创建迁移文件（如果改表结构）

### 代码风格

- 使用 TypeScript 严格模式
- Entity 使用 MikroORM 装饰器
- Controller 使用 NestJS 装饰器 + Swagger 装饰器
- DTO 使用 class-validator 装饰器
- 所有接口必须有 Swagger 文档
- 权限码格式：`模块:实体:操作`，如 `system:user:create`

## PRD 文档

详细需求文档在 `prd/` 目录下：

- `prd/00-overview.md` — 项目总览、架构、响应格式、认证流程
- `prd/01-framework.md` — libs/core 框架库详细设计
- `prd/02-system-module.md` — system 模块详细设计（用户/角色/菜单/部门/字典等）
- `prd/03-monorepo-integration.md` — monorepo 集成配置

**开发前务必先阅读对应的 PRD 文档。**

## 常用命令

```bash
# 安装依赖（根目录）
pnpm install

# 启动后端开发服务器
pnpm -F @vben/backend-api run dev

# 启动前端开发服务器
pnpm -F @vben/web-antd run dev

# 构建后端
pnpm -F @vben/backend-api run build

# 类型检查
pnpm -F @vben/backend-api run typecheck

# 数据库迁移
cd apps/backend-api && npx mikro-orm migration:create
cd apps/backend-api && npx mikro-orm migration:up
```
