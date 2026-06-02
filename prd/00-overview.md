# Vben Admin NestJS — NestJS 后端迁移 PRD

## 项目概述

将现有 ruoyi-vue-pro (Java Spring Boot) 后端完全迁移到 NestJS + MikroORM，集成到 vben-admin-nestjs monorepo 中，实现全栈 TypeScript。

## 仓库信息

- **仓库**: `vben-admin-nestjs` (基于 vue-vben-admin v5.8.x fork)
- **Git**: `https://github.com/xingyu4j/vben-admin-nestjs.git`
- **前端**: `web-antdv-next`（Ant Design Vue Next）— 主力前端应用
- **后端**: `backend-service`（NestJS）— 替代 Java 后端

## 核心约束

1. **数据库**: MySQL（对接现有 vben_admin 库，不改表结构）
2. **ORM**: MikroORM（Unit of Work + Filter 机制）
3. **响应格式**: 直接使用 Vben 前端约定（code=0 成功，data 字段）
4. **权限模型**: RBAC，兼容 Vben 的权限码 + 路由菜单体系
5. **不做 1:1 迁移**: 根据 NestJS 最佳实践重新设计
6. **前期模块**: 只做 auth、system、infra
7. **字段命名**: 以数据库为准，前端适配后端，不做字段名转换
8. **状态值**: `status = 0` 表示启用，`status = 1` 表示禁用，前端适配

## 目录结构

```
vben-admin-nestjs/
├── apps/
│   ├── web-antdv-next/            # 主力前端（Ant Design Vue Next）
│   ├── web-antd/                  # 前端（保留）
│   ├── web-ele/                   # 前端（保留）
│   ├── backend-mock/              # Mock 服务（保留）
│   └── backend-service/           # ← NestJS 后端（新增）
│       ├── src/
│       │   ├── app.module.ts
│       │   ├── main.ts
│       │   └── modules/
│       │       ├── auth/          # 认证模块
│       │       ├── system/        # 系统管理（用户/角色/菜单/部门/字典/日志/配置/通知）
│       │       └── infra/         # 基础设施（文件上传/定时任务）
│       ├── database/
│       ├── package.json           # @vben/backend-service
│       ├── nest-cli.json
│       ├── tsconfig.json
│       └── .env
├── libs/                          # 后端共享库
│   ├── @core/                     # 内部核心（apps 不能直接引用）
│   │   ├── core/                  # @vben-core/server-core — 通用工具、异常、响应、守卫
│   │   ├── database/              # @vben-core/server-database — MikroORM 封装
│   │   ├── redis/                 # @vben-core/server-redis — Redis 封装
│   │   ├── auth/                  # @vben-core/server-auth — 认证核心
│   │   └── swagger/               # @vben-core/server-swagger — Swagger 配置
│   ├── server/                    # @vben/server — 服务基座（聚合 @core，暴露给 apps）
│   └── types/                     # @vben/server-types — 前后端 API 类型契约
├── packages/                      # 前端共享包（不动）
└── pnpm-workspace.yaml            # 新增 libs/*
```

## 包命名规范

| 层级 | 包名 | 示例 | 说明 |
| --- | --- | --- | --- |
| 内部核心 | `@vben-core/server-*` | `@vben-core/server-core`, `@vben-core/server-database` | 仅 libs 内部使用 |
| 公共服务 | `@vben/server` | `@vben/server` | apps 可引用 |
| API 类型 | `@vben/server-types` | `@vben/server-types` | 前后端共享 |
| 前端应用 | `@vben/web-antdv-next` | — | 不变 |
| 前端核心 | `@vben-core/*` | `@vben-core/shared` | 不变 |

## 包依赖规则

```
apps/backend-service → @vben/server, @vben/server-types
                        ↓
libs/server → @vben-core/server-core, @vben-core/server-database, @vben-core/server-redis, @vben-core/server-auth, @vben-core/server-swagger
libs/@core/* → 仅被 libs/server 和 libs/@core/* 之间互相引用
libs/types → 无依赖，纯类型定义

规则：
- apps/ 下的包只能引用 libs/server 和 libs/types
- apps/ 下的包不能引用 libs/@core/*
- libs/@core/* 不能引用 libs/server（反向依赖禁止）
```

## 响应格式约定（Vben 前端要求）

### 成功响应

```json
{ "code": 0, "data": { ... }, "error": null, "message": "ok" }
```

### 分页响应

```json
{ "code": 0, "data": { "items": [...], "total": 100 }, "error": null, "message": "ok" }
```

### 错误响应

```json
{ "code": -1, "data": null, "error": "详细错误", "message": "用户可见消息" }
```

## 认证流程

```
1. POST /auth/login { username, password }
   → { code: 0, data: { accessToken }, message: "ok" }
   → 后端设置 HttpOnly Cookie: refreshToken

2. GET /user/info (Authorization: Bearer ***   → { code: 0, data: UserInfo, message: "ok" }

3. GET /auth/codes (Authorization: Bearer ***   → { code: 0, data: ["system:user:list", ...], message: "ok" }

4. POST /auth/refresh (Cookie: refreshToken)
   → { code: 0, data: "new-access-token", message: "ok" }

5. POST /auth/logout
   → { code: 0, data: null, message: "ok" }
```

### UserInfo 返回格式

```typescript
{
  userId: number,        // number 类型（不做 string 转换）
  username: string,
  realName: string,      // 取 nickname 字段
  avatar: string,
  roles: string[],       // 角色 code 数组 ["super", "admin"]
  desc: string,
  homePath: string,
}
```

## 菜单数据结构

**原则：以数据库字段为准，前端适配后端。不做字段名转换。**

```typescript
interface SystemMenu {
  id: number; // number 类型
  parentId: number; // 父级 ID（0=顶级）
  name: string; // 路由名称
  path: string; // 路由路径
  component?: string; // 组件路径
  redirect?: string;
  type: number; // 0=目录 1=菜单 2=按钮
  status: number; // 0=启用 1=禁用
  permission?: string; // 权限标识（不叫 authCode）
  icon?: string; // 图标
  sort?: number; // 排序
  visible?: number; // 是否可见
  meta?: {
    title?: string;
    icon?: string;
    order?: number;
    affixTab?: boolean;
    keepAlive?: boolean;
    hideInMenu?: boolean;
    hideChildrenInMenu?: boolean;
    hideInBreadcrumb?: boolean;
    hideInTab?: boolean;
    badge?: string;
    badgeType?: 'dot' | 'normal';
    badgeVariants?: string;
    iframeSrc?: string;
    link?: string;
  };
  children?: SystemMenu[];
}
```

## 技术栈

| 组件   | 包名                                | 说明                   |
| ------ | ----------------------------------- | ---------------------- |
| 框架   | NestJS 10.x                         | 模块化后端框架         |
| ORM    | `@vben-core/server-database`        | MikroORM 6.x 封装      |
| 数据库 | MySQL 8.x                           | 对接现有 vben_admin 库 |
| 认证   | `@vben-core/server-auth`            | JWT + Refresh Token    |
| Redis  | `@vben-core/server-redis`           | ioredis 封装           |
| 文档   | `@vben-core/server-swagger`         | OpenAPI 3.0            |
| 校验   | class-validator + class-transformer | DTO 校验               |
| 日志   | nestjs-pino                         | 结构化日志             |
| 配置   | @nestjs/config                      | .env 管理              |

## 迁移范围

### Phase 1 — 核心基建（本文档覆盖）

- [ ] `libs/@core/*` — 5 个内部核心包
- [ ] `libs/server` — 服务基座
- [ ] `libs/types` — API 类型
- [ ] `apps/backend-service` — NestJS 应用入口
- [ ] auth 模块 — 登录/登出/token 刷新
- [ ] system 模块 — 用户/角色/菜单/部门/字典/日志/配置/通知
- [ ] infra 模块 — 文件上传/定时任务

### Phase 2 — 业务模块（后续文档）

- [ ] pm — 项目管理
- [ ] hrm — 人力资源
- [ ] fin — 财务
- [ ] crm — 客户关系
- [ ] devops — 研发运维
