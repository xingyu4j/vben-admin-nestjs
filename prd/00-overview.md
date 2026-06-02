# Shuduo Admin — NestJS 后端迁移 PRD

## 项目概述

将现有 ruoyi-vue-pro (Java Spring Boot) 后端完全迁移到 NestJS + MikroORM，集成到 vben-admin-nestjs monorepo 中，实现全栈 TypeScript。

## 仓库信息

- **仓库**: `vben-admin-nestjs` (基于 vue-vben-admin v5.8.x fork)
- **Git**: `https://github.com/xingyu4j/vben-admin-nestjs.git`
- **前端**: `web-antdv-next`（Ant Design Vue Next）— 主力前端应用
- **后端**: `backend-service`（NestJS）— 替代 Java 后端

## 核心约束

1. **数据库**: MySQL（对接现有 shuduo 库，不改表结构）
2. **ORM**: MikroORM（Unit of Work + Filter 机制）
3. **响应格式**: 直接使用 Vben 前端约定，不复用 ruoyi 的 CommonResult
4. **权限模型**: RBAC，兼容 Vben 的权限码 + 路由菜单体系
5. **不做 1:1 迁移**: 根据 NestJS 最佳实践重新设计，简化 ruoyi 中的冗余抽象
6. **前期模块**: 只做 auth、system、infra，其他业务模块后续按需迁移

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
│       │       ├── auth/          # 认证模块（登录/登出/token 刷新）
│       │       ├── system/        # 系统管理（用户/角色/菜单/部门/字典/日志/配置/通知）
│       │       └── infra/         # 基础设施（文件上传/定时任务/代码生成）
│       ├── database/
│       │   ├── migrations/
│       │   └── seeds/
│       ├── package.json           # @vben/backend-service
│       ├── nest-cli.json
│       ├── tsconfig.json
│       └── .env
├── libs/                          # 后端共享库
│   ├── @core/                     # 内部核心（apps 不能直接引用）
│   │   ├── core/                  # @shuduo-core/core — 通用工具、异常、响应格式
│   │   ├── database/              # @shuduo-core/database — MikroORM 封装
│   │   ├── redis/                 # @shuduo-core/redis — Redis 封装
│   │   ├── auth/                  # @shuduo-core/auth — 认证核心（JWT 签发/验证）
│   │   └── swagger/               # @shuduo-core/swagger — Swagger 配置
│   ├── server/                    # @shuduo/server — 后端服务基座（聚合 @core，暴露给 apps）
│   └── types/                     # @shuduo/types — 前后端 API 类型契约
├── packages/                      # 前端共享包（不动）
└── pnpm-workspace.yaml            # 新增 libs/*
```

## 包依赖规则

```
apps/backend-service → @shuduo/server, @shuduo/types
                        ↓
libs/server → @shuduo-core/core, @shuduo-core/database, @shuduo-core/redis, @shuduo-core/auth, @shuduo-core/swagger
libs/@core/* → 仅被 libs/server 和 libs/@core/* 之间互相引用
libs/types → 无依赖，纯类型定义

规则：
- apps/ 下的包只能引用 libs/server 和 libs/types
- apps/ 下的包不能引用 libs/@core/*
- libs/@core/* 不能引用 libs/server（反向依赖禁止）
```

## 命名规范

| 层级 | 包名前缀 | 示例 | 说明 |
| --- | --- | --- | --- |
| 内部核心 | `@shuduo-core/` | `@shuduo-core/core`, `@shuduo-core/database` | 仅 libs 内部使用 |
| 公共服务 | `@shuduo/` | `@shuduo/server`, `@shuduo/types` | apps 可引用 |
| 前端应用 | `@vben/` | `@vben/web-antdv-next` | 不变 |
| 前端共享 | `@vben-core/` | `@vben-core/shared` | 不变 |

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

3. GET /auth/codes (Authorization: Bearer ***   → { code: 0, data: ["System:User:List", ...], message: "ok" }

4. POST /auth/refresh (Cookie: refreshToken)
   → { code: 0, data: "new-access-token", message: "ok" }

5. POST /auth/logout
   → { code: 0, data: null, message: "ok" }
```

### UserInfo 返回格式

```typescript
{
  userId: string,        // 用户 ID（string 类型！）
  username: string,      // 用户名
  realName: string,      // 真实姓名
  avatar: string,        // 头像 URL
  roles: string[],       // 角色标识列表 ["super", "admin"]
  desc: string,          // 用户描述
  homePath: string,      // 首页地址
  token: string,         // accessToken（登录接口返回，/user/info 不需要）
}
```

## 菜单数据结构（Vben v5.8 格式）

**关键：** 菜单数据结构必须严格匹配 Vben 前端的 `SystemMenuApi.SystemMenu` 类型。

```typescript
interface SystemMenu {
  id: string; // 菜单 ID（string 类型！）
  pid: string; // 父级 ID
  name: string; // 路由名称（唯一）
  path: string; // 路由路径（必须以 / 开头）
  component?: string; // 前端组件路径
  redirect?: string;
  type: 'catalog' | 'menu' | 'embedded' | 'link' | 'button';
  status: 0 | 1; // 0=禁用 1=启用（注意：与 ruoyi 相反！）
  authCode?: string; // 权限标识，如 "System:User:List"
  meta?: {
    title?: string; // 菜单标题（支持 i18n key）
    icon?: string; // 图标
    activeIcon?: string; // 激活图标
    activePath?: string; // 激活路径
    order?: number; // 排序
    affixTab?: boolean; // 固定标签页
    affixTabOrder?: number;
    badge?: string; // 角标
    badgeType?: 'dot' | 'normal';
    badgeVariants?:
      | 'default'
      | 'destructive'
      | 'primary'
      | 'success'
      | 'warning';
    keepAlive?: boolean; // 缓存页面
    hideInMenu?: boolean; // 菜单中隐藏
    hideChildrenInMenu?: boolean;
    hideInBreadcrumb?: boolean;
    hideInTab?: boolean;
    iframeSrc?: string; // iframe 地址（embedded 类型）
    link?: string; // 外链地址（link 类型）
    maxNumOfOpenTab?: number;
    noBasicLayout?: boolean;
    openInNewWindow?: boolean;
    query?: Record<string, any>;
  };
  children?: SystemMenu[];
}
```

### 数据库 status 映射

| 数据库字段   | Vben 前端          | 说明                          |
| ------------ | ------------------ | ----------------------------- |
| `status = 0` | `status: 1` (启用) | **ruoyi 0=启用，Vben 1=启用** |
| `status = 1` | `status: 0` (禁用) | **必须转换！**                |

### type 映射

| 数据库 (ruoyi) | Vben 前端 |
| -------------- | --------- |
| 0 (目录)       | `catalog` |
| 1 (菜单)       | `menu`    |
| 2 (按钮)       | `button`  |

### authCode 映射

| 数据库 (ruoyi)    | Vben 前端       |
| ----------------- | --------------- |
| `permission` 字段 | `authCode` 字段 |

## 技术栈

| 组件   | 包名                                | 说明                |
| ------ | ----------------------------------- | ------------------- |
| 框架   | NestJS 10.x                         | 模块化后端框架      |
| ORM    | `@shuduo-core/database`             | MikroORM 6.x 封装   |
| 数据库 | MySQL 8.x                           | 对接现有 shuduo 库  |
| 认证   | `@shuduo-core/auth`                 | JWT + Refresh Token |
| Redis  | `@shuduo-core/redis`                | ioredis 封装        |
| 文档   | `@shuduo-core/swagger`              | OpenAPI 3.0         |
| 校验   | class-validator + class-transformer | DTO 校验            |
| 日志   | nestjs-pino                         | 结构化日志          |
| 配置   | @nestjs/config                      | .env 管理           |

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
