# Shuduo Admin — NestJS 后端迁移 PRD

## 项目概述

将现有 ruoyi-vue-pro (Java Spring Boot) 后端完全迁移到 NestJS + MikroORM，集成到 vben-admin-nestjs monorepo 中，实现全栈 TypeScript。

## 仓库信息

- **仓库**: `vben-admin-nestjs` (基于 vue-vben-admin v5.8.x fork)
- **Git**: `https://github.com/xingyu4j/vben-admin-nestjs.git`
- **前端**: Vben Admin (Ant Design Vue)，保持不变
- **后端**: 新建 NestJS 应用，替代 Java 后端

## 核心约束

1. **数据库**: MySQL（对接现有 shuduo 库，不改表结构）
2. **ORM**: MikroORM（Unit of Work + Filter 机制）
3. **响应格式**: 直接使用 Vben 前端约定，不复用 ruoyi 的 CommonResult
4. **权限模型**: RBAC，兼容 Vben 的权限码 + 路由菜单体系
5. **不做 1:1 迁移**: 根据 NestJS 最佳实践重新设计，简化 ruoyi 中的冗余抽象

## 目录结构

```
vben-admin-nestjs/
├── apps/
│   ├── web-antd/                  # 前端（不变）
│   ├── web-ele/                   # 前端（不变）
│   ├── backend-mock/              # Mock 服务（保留，开发时用）
│   └── backend-api/               # ← NestJS 后端（新增）
│       ├── src/
│       │   ├── app.module.ts
│       │   ├── main.ts
│       │   └── modules/
│       │       ├── system/        # 系统管理（用户/角色/菜单/部门/字典/日志/配置/通知）
│       │       ├── pm/            # 项目管理
│       │       ├── hrm/           # 人力资源
│       │       ├── fin/           # 财务
│       │       ├── crm/           # 客户关系
│       │       ├── devops/        # 研发运维
│       │       └── auth/          # 认证模块（登录/登出/token 刷新）
│       ├── database/
│       │   ├── migrations/
│       │   └── seeds/
│       ├── package.json
│       ├── nest-cli.json
│       ├── tsconfig.json
│       └── .env
├── libs/                          # 后端共享（新增）
│   ├── core/                      # @shuduo/core — 核心框架
│   ├── shared/                    # @shuduo/shared — 跨模块 DTO/工具
│   └── types/                     # @shuduo/api-types — 前后端 API 契约
├── packages/                      # 前端共享包（不动）
└── pnpm-workspace.yaml            # 新增 libs/*
```

## 响应格式约定（Vben 前端要求）

### 成功响应

```json
{
  "code": 0,
  "data": { ... },
  "error": null,
  "message": "ok"
}
```

### 分页响应

```json
{
  "code": 0,
  "data": {
    "items": [ ... ],
    "total": 100
  },
  "error": null,
  "message": "ok"
}
```

### 错误响应

```json
{
  "code": -1,
  "data": null,
  "error": "错误详情",
  "message": "用户可见的错误信息"
}
```

### 前端处理逻辑（不可更改）

```typescript
// apps/web-antd/src/api/request.ts
client.addResponseInterceptor(
  defaultResponseInterceptor({
    codeField: 'code',
    dataField: 'data',
    successCode: 0,
  }),
);
// responseReturn: 'data' → 前端直接取 response.data
```

## 认证流程

```
1. POST /auth/login { username, password }
   → { code: 0, data: { accessToken }, message: "ok" }
   → 后端设置 HttpOnly Cookie: refreshToken

2. GET /user/info (Authorization: Bearer <accessToken>)
   → { code: 0, data: UserInfo, message: "ok" }

3. GET /auth/codes (Authorization: Bearer <accessToken>)
   → { code: 0, data: ["system:user:list", ...], message: "ok" }

4. POST /auth/refresh (Cookie: refreshToken)
   → { code: 0, data: "new-access-token", message: "ok" }

5. POST /auth/logout
   → { code: 0, data: null, message: "ok" }
   → 清除 Cookie
```

### UserInfo 返回格式

```typescript
// 必须匹配 Vben 的 BasicUserInfo + UserInfo 类型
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

## 菜单路由格式

后端返回菜单树，前端自动转换为 Vue Router 路由：

```typescript
// RouteRecordStringComponent
{
  id: number,
  name: string,                    // 路由名称（唯一）
  path: string,                    // 路由路径
  component: string,               // 前端组件路径（字符串）
  type: 'catalog' | 'menu' | 'embedded' | 'link' | 'button',
  status: 0 | 1,                   // 0=禁用 1=启用
  redirect?: string,
  meta: {
    title: string,                 // 菜单标题（支持 i18n key）
    icon?: string,                 // 图标
    order?: number,                // 排序
    affixTab?: boolean,            // 固定标签页
    badge?: string,                // 角标
    badgeType?: 'dot' | 'normal',
    badgeVariants?: string,
    keepAlive?: boolean,
    authority?: string[],          // 按钮级权限
    menuVisibleWithForbidden?: boolean,  // 无权限时显示但 403
    link?: string,                 // 外链地址
    iframeSrc?: string,            // iframe 地址
  },
  children?: RouteRecordStringComponent[],
}
```

## 权限模型

### 后端权限校验

```typescript
@RequirePermission('system:user:list')
async getUserList() { ... }
```

### 前端权限码

- 菜单级: 通过路由表中的 `meta.authority` 控制
- 按钮级: 通过 `authCodes` 数组 + `v-access` 指令控制
- 权限码格式: `模块:实体:操作`，如 `system:user:create`

## 技术栈

| 组件   | 选型                                | 说明                        |
| ------ | ----------------------------------- | --------------------------- |
| 框架   | NestJS 10.x                         | 模块化后端框架              |
| ORM    | MikroORM 6.x                        | Unit of Work + Identity Map |
| 数据库 | MySQL 8.x                           | 对接现有 shuduo 库          |
| 认证   | @nestjs/passport + @nestjs/jwt      | JWT + Refresh Token         |
| 密码   | bcrypt                              | 加密存储                    |
| 校验   | class-validator + class-transformer | DTO 校验                    |
| 文档   | @nestjs/swagger                     | OpenAPI 3.0                 |
| 日志   | nestjs-pino                         | 结构化日志                  |
| 缓存   | @nestjs/cache-manager + ioredis     | Redis 缓存                  |
| 定时   | @nestjs/schedule                    | Cron 任务                   |
| 配置   | @nestjs/config                      | .env 管理                   |

## 迁移范围

### Phase 1 — 核心基建（本文档覆盖）

- [ ] `libs/core` — 框架基础库
- [ ] `libs/shared` — 跨模块共享
- [ ] `libs/types` — API 类型定义
- [ ] `apps/backend-api` — NestJS 应用入口
- [ ] auth 模块 — 登录/登出/token 刷新
- [ ] system 模块 — 用户/角色/菜单/部门/字典/日志/配置/通知

### Phase 2 — 业务模块 P0（后续文档）

- [ ] pm — 项目管理
- [ ] hrm — 人力资源

### Phase 3 — 业务模块 P1

- [ ] fin — 财务
- [ ] crm — 客户关系
- [ ] devops — 研发运维

### 不迁移的模块

以下模块为 ruoyi 框架自带，非自研业务，后续按需迁移：

mall, mes, iot, erp, member, pay, mp, bpm, ai, infra, report, feishu
