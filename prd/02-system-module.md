# system 模块 — 系统管理

> 对应 ruoyi 的 yudao-module-system，是所有业务模块的基础。

## 模块概览

| 子模块 | 路径                     | Controller       | 说明                 |
| ------ | ------------------------ | ---------------- | -------------------- |
| auth   | `modules/auth/`          | AuthController   | 登录/登出/token 刷新 |
| user   | `modules/system/user/`   | UserController   | 用户管理             |
| role   | `modules/system/role/`   | RoleController   | 角色管理             |
| menu   | `modules/system/menu/`   | MenuController   | 菜单/权限管理        |
| dept   | `modules/system/dept/`   | DeptController   | 部门管理             |
| dict   | `modules/system/dict/`   | DictController   | 字典管理             |
| config | `modules/system/config/` | ConfigController | 参数配置             |
| notice | `modules/system/notice/` | NoticeController | 通知公告             |
| log    | `modules/system/log/`    | LogController    | 操作日志             |

---

## 1. auth 模块

### API 接口

```
POST /api/auth/login          登录
POST /api/auth/logout         登出
POST /api/auth/refresh        刷新 token
GET  /api/auth/codes          获取权限码
```

### POST /api/auth/login

**请求体：**

```typescript
{
  username: string; // 用户名
  password: string; // 密码（明文，后端 bcrypt 校验）
}
```

**成功响应：**

```json
{
  "code": 0,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs..."
  },
  "error": null,
  "message": "ok"
}
```

**后端逻辑：**

1. 查询 `system_user` 表，`username` 匹配且 `deleted = 0`
2. `bcrypt.compare(password, user.password)`
3. 签发 accessToken（有效期 2h）+ refreshToken（HttpOnly Cookie，有效期 7d）
4. 返回 accessToken

### POST /api/auth/refresh

**请求：** Cookie 中携带 refreshToken

**成功响应：**

```json
{
  "code": 0,
  "data": "new-access-token-string",
  "error": null,
  "message": "ok"
}
```

### GET /api/auth/codes

**请求头：** `Authorization: Bearer <accessToken>`

**成功响应：**

```json
{
  "code": 0,
  "data": ["system:user:list", "system:user:create", "pm:project:query"],
  "error": null,
  "message": "ok"
}
```

**后端逻辑：**

1. 从 JWT 解析 userId
2. 查询用户角色 → 角色权限 → 去重返回权限码列表
3. 超级管理员（id=1）返回 `["*:*:*"]`

---

## 2. user 模块

### 数据库表：`system_user`

```sql
-- 现有表结构，不需要修改
CREATE TABLE `system_user` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `username` varchar(30) NOT NULL,
  `password` varchar(100) NOT NULL DEFAULT '',
  `nickname` varchar(30) NOT NULL,
  `remark` varchar(500) DEFAULT NULL,
  `dept_id` bigint DEFAULT NULL,
  `post_ids` varchar(200) DEFAULT NULL,
  `email` varchar(50) DEFAULT '',
  `mobile` varchar(11) DEFAULT '',
  `sex` tinyint DEFAULT 0,
  `avatar` varchar(512) DEFAULT '',
  `status` tinyint NOT NULL DEFAULT 0,
  `login_ip` varchar(50) DEFAULT '',
  `login_date` datetime DEFAULT NULL,
  `create_by` varchar(64) DEFAULT '',
  `create_time` datetime DEFAULT NULL,
  `update_by` varchar(64) DEFAULT '',
  `update_time` datetime DEFAULT NULL,
  `deleted` bit(1) NOT NULL DEFAULT b'0',
  `tenant_id` bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
);
```

### Entity 设计

```typescript
@Entity({ tableName: 'system_user' })
export class SystemUser extends BaseEntity {
  @Property({ length: 30 })
  username!: string;

  @Property({ length: 100 })
  password!: string;

  @Property({ length: 30 })
  nickname!: string;

  @Property({ length: 500, nullable: true })
  remark?: string;

  @Property({ type: 'bigint', nullable: true })
  deptId?: number;

  @Property({ length: 200, nullable: true })
  postIds?: string;

  @Property({ length: 50, default: '' })
  email!: string;

  @Property({ length: 11, default: '' })
  mobile!: string;

  @Property({ type: 'tinyint', default: 0 })
  sex!: number;

  @Property({ length: 512, default: '' })
  avatar!: string;

  @Property({ type: 'tinyint', default: 0 })
  status!: number;

  @Property({ length: 50, default: '' })
  loginIp!: string;

  @Property({ type: 'datetime', nullable: true })
  loginDate?: Date;

  @Property({ type: 'bigint', default: 0 })
  tenantId!: number;
}
```

### API 接口

```
GET    /api/system/user/page          分页查询
GET    /api/system/user/:id           详情
POST   /api/system/user/create        创建
PUT    /api/system/user/update        更新
DELETE /api/system/user/delete/:id    删除
PUT    /api/system/user/update-status 修改状态
PUT    /api/system/user/update-password 修改密码
GET    /api/system/user/simple-list   简单列表（下拉选择用）
GET    /api/system/user/profile        个人信息
PUT    /api/system/user/update-profile 更新个人信息
```

### GET /api/system/user/page

**查询参数：**

```typescript
class QueryUserDTO extends PageParam {
  username?: string;
  nickname?: string;
  mobile?: string;
  status?: number;
  deptId?: number;
  createTime?: [string, string]; // 时间范围
}
```

**成功响应：**

```json
{
  "code": 0,
  "data": {
    "items": [
      {
        "id": 1,
        "username": "admin",
        "nickname": "管理员",
        "deptId": 100,
        "deptName": "数舵科技",
        "email": "admin@shuduo.com",
        "mobile": "13800138000",
        "sex": 0,
        "avatar": "",
        "status": 0,
        "createTime": "2024-01-01 00:00:00"
      }
    ],
    "total": 100
  },
  "error": null,
  "message": "ok"
}
```

**注意：** `deptName` 需要通过 JOIN 或者 Service 层补充，不在 `system_user` 表中。

### POST /api/system/user/create

**请求体：**

```typescript
class CreateUserDTO {
  username: string;
  password: string;
  nickname: string;
  deptId?: number;
  postIds?: number[];
  email?: string;
  mobile?: string;
  sex?: number;
  status?: number;
  remark?: string;
  roleIds?: number[]; // 关联角色
  postIds?: number[]; // 关联岗位
}
```

**后端逻辑：**

1. 校验 username 唯一性
2. `bcrypt.hash(password)` 加密
3. 保存用户 + 关联角色（`system_user_role`）+ 关联岗位（`system_user_post`）
4. 记录操作日志

---

## 3. role 模块

### 数据库表：`system_role`

```sql
CREATE TABLE `system_role` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(30) NOT NULL,
  `code` varchar(100) NOT NULL,
  `sort` int NOT NULL DEFAULT 0,
  `data_scope` tinyint DEFAULT 1,
  `data_scope_dept_ids` varchar(500) DEFAULT '',
  `status` tinyint NOT NULL DEFAULT 0,
  `remark` varchar(500) DEFAULT NULL,
  -- ... 标准审计字段
);
```

### 关联表

- `system_user_role` — 用户-角色关联
- `system_role_menu` — 角色-菜单关联

### API 接口

```
GET    /api/system/role/page          分页查询
GET    /api/system/role/:id           详情（含菜单 ID 列表）
POST   /api/system/role/create        创建
PUT    /api/system/role/update        更新
DELETE /api/system/role/delete/:id    删除
GET    /api/system/role/simple-list   简单列表
GET    /api/system/role/data-scope    数据范围
PUT    /api/system/role/update-data-scope 更新数据范围
```

### 数据权限设计

```typescript
// system_role 表的 data_scope 字段
// 1=全部数据 2=自定义数据 3=本部门数据 4=本部门及以下数据 5=仅本人数据

// 查询时，根据当前用户角色的 data_scope 注入 WHERE 条件
// MikroORM Filter 实现：
@Filter({
  name: 'dataScope',
  cond: (args) => {
    if (args.scope === 1) return {};  // 全部
    if (args.scope === 3) return { deptId: args.deptId };
    if (args.scope === 5) return { createBy: args.userId };
    // ...
  },
})
```

---

## 4. menu 模块

### 数据库表：`system_menu`

```sql
CREATE TABLE `system_menu` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL COMMENT '路由名称',
  `permission` varchar(100) DEFAULT NULL COMMENT '权限标识',
  `type` tinyint NOT NULL COMMENT '类型 0=目录 1=菜单 2=按钮',
  `sort` int DEFAULT 0,
  `parent_id` bigint DEFAULT 0,
  `path` varchar(200) DEFAULT '' COMMENT '路由地址',
  `icon` varchar(100) DEFAULT '#' COMMENT '图标',
  `component` varchar(255) DEFAULT NULL COMMENT '组件路径',
  `status` tinyint NOT NULL DEFAULT 0,
  `visible` bit(1) DEFAULT b'1',
  `keep_alive` bit(1) DEFAULT b'1',
  -- ... 标准审计字段
);
```

### API 接口

```
GET    /api/system/menu/list          列表（树形）
GET    /api/system/menu/:id           详情
POST   /api/system/menu/create        创建
PUT   /api/system/menu/update        更新
DELETE /api/system/menu/delete/:id    删除
GET    /api/menu/all                  前端路由菜单（Vben 格式）
```

### GET /api/menu/all — 关键接口

**返回格式必须匹配 Vben 的 `RouteRecordStringComponent`：**

```typescript
// 返回值
[
  {
    id: 1,
    name: 'Dashboard',
    path: '/dashboard',
    component: 'BasicLayout', // 布局组件
    type: 'catalog',
    status: 1,
    meta: {
      icon: 'lucide:layout-dashboard',
      title: 'page.dashboard.title',
      order: -1,
    },
    children: [
      {
        id: 101,
        name: 'Analytics',
        path: '/analytics',
        component: '/dashboard/analytics/index', // 页面组件路径
        type: 'menu',
        status: 1,
        meta: {
          icon: 'lucide:bar-chart-3',
          title: 'page.dashboard.analytics',
          affixTab: true,
        },
      },
    ],
  },
];
```

**后端逻辑：**

1. 查询 `system_menu` 表，`status = 0`（启用）
2. 超级管理员返回全部菜单
3. 普通用户：用户 → 角色 → 菜单，取并集
4. 转换为 Vben 格式（type 映射、component 路径处理）
5. 返回树形结构

**type 映射：** | 数据库 | Vben | |--------|------| | 0 (目录) | `catalog` | | 1 (菜单) | `menu` | | 2 (按钮) | `button` |

---

## 5. dept 模块

### 数据库表：`system_dept`

```sql
CREATE TABLE `system_dept` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(30) NOT NULL,
  `parent_id` bigint DEFAULT 0,
  `sort` int DEFAULT 0,
  `leader` varchar(20) DEFAULT NULL,
  `phone` varchar(11) DEFAULT NULL,
  `email` varchar(50) DEFAULT NULL,
  `status` tinyint NOT NULL DEFAULT 0,
  -- ... 标准审计字段
);
```

### API 接口

```
GET    /api/system/dept/list          列表（树形）
GET    /api/system/dept/:id           详情
POST   /api/system/dept/create        创建
PUT    /api/system/dept/update        更新
DELETE /api/system/dept/delete/:id    删除
GET    /api/system/dept/simple-list   简单列表
```

---

## 6. dict 模块

### 数据库表

- `system_dict_type` — 字典类型
- `system_dict_data` — 字典数据

### API 接口

```
GET    /api/system/dict-type/page     字典类型分页
POST   /api/system/dict-type/create   创建字典类型
PUT    /api/system/dict-type/update   更新字典类型
DELETE /api/system/dict-type/delete/:id 删除字典类型

GET    /api/system/dict-data/page     字典数据分页
GET    /api/system/dict-data/list     字典数据列表（按 type 查询）
POST   /api/system/dict-data/create   创建字典数据
PUT    /api/system/dict-data/update   更新字典数据
DELETE /api/system/dict-data/delete/:id 删除字典数据
```

### GET /api/system/dict-data/list?type=sys_user_sex

```json
{
  "code": 0,
  "data": [
    {
      "id": 1,
      "label": "男",
      "value": "0",
      "dictType": "sys_user_sex",
      "sort": 1
    },
    {
      "id": 2,
      "label": "女",
      "value": "1",
      "dictType": "sys_user_sex",
      "sort": 2
    },
    {
      "id": 3,
      "label": "未知",
      "value": "2",
      "dictType": "sys_user_sex",
      "sort": 3
    }
  ],
  "error": null,
  "message": "ok"
}
```

---

## 7. config 模块

### 数据库表：`system_config`

### API 接口

```
GET    /api/system/config/page        分页查询
GET    /api/system/config/key/:key    按 key 查询
POST   /api/system/config/create      创建
PUT    /api/system/config/update      更新
DELETE /api/system/config/delete/:id  删除
```

---

## 8. notice 模块

### 数据库表：`system_notice`

### API 接口

```
GET    /api/system/notice/page        分页查询
GET    /api/system/notice/:id         详情
POST   /api/system/notice/create      创建
PUT    /api/system/notice/update      更新
DELETE /api/system/notice/delete/:id  删除
```

---

## 9. log 模块

### 数据库表

- `system_operate_log` — 操作日志
- `system_login_log` — 登录日志

### API 接口

```
GET    /api/system/operate-log/page   操作日志分页
GET    /api/system/login-log/page     登录日志分页
```

---

## 前端 API 对接清单

| 前端文件           | 接口                | 后端路由                 |
| ------------------ | ------------------- | ------------------------ |
| `api/core/auth.ts` | `loginApi`          | `POST /api/auth/login`   |
| `api/core/auth.ts` | `refreshTokenApi`   | `POST /api/auth/refresh` |
| `api/core/auth.ts` | `logoutApi`         | `POST /api/auth/logout`  |
| `api/core/auth.ts` | `getAccessCodesApi` | `GET /api/auth/codes`    |
| `api/core/user.ts` | `getUserInfoApi`    | `GET /api/user/info`     |
| `api/core/menu.ts` | `getAllMenusApi`    | `GET /api/menu/all`      |

**这些接口是 Vben 框架硬编码调用的，必须精确匹配路径和返回格式。**

---

## 开发顺序

```
1. auth 模块（登录/登出/token）     → 验证: 前端能登录
2. user/info 接口                  → 验证: 登录后能获取用户信息
3. menu/all 接口                   → 验证: 登录后菜单正确显示
4. auth/codes 接口                 → 验证: 按钮权限生效
5. user CRUD                       → 验证: 系统管理-用户管理页面
6. role CRUD + 权限分配            → 验证: 角色管理页面
7. menu CRUD                       → 验证: 菜单管理页面
8. dept CRUD                       → 验证: 部门管理页面
9. dict CRUD                       → 验证: 字典管理页面
10. config / notice / log          → 验证: 其他系统管理页面
```

**每个步骤验证通过后再进入下一步，确保前端零改动即可使用。**
