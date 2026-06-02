# system 模块 — 系统管理

> 对应 ruoyi 的 yudao-module-system。前期只做核心子模块。 **字段命名原则：以数据库为准，前端适配后端。不做字段名转换。**

## 字段约定

| 项目         | 规则                                                       |
| ------------ | ---------------------------------------------------------- |
| `id`         | number（bigint），不做 string 转换                         |
| `parent_id`  | 数据库字段名，后端返回 `parentId`（驼峰），不叫 `pid`      |
| `permission` | 权限标识字段，不叫 `authCode`                              |
| `status`     | `0`=启用, `1`=禁用。前端适配，不做反转                     |
| `type`       | 数字类型：`0`=目录, `1`=菜单, `2`=按钮。前端用字典映射显示 |

## 模块概览

| 子模块 | 路径                     | 优先级 | 说明                        |
| ------ | ------------------------ | ------ | --------------------------- |
| auth   | `modules/auth/`          | P0     | 登录/登出/token 刷新/权限码 |
| user   | `modules/system/user/`   | P0     | 用户管理                    |
| role   | `modules/system/role/`   | P0     | 角色管理                    |
| menu   | `modules/system/menu/`   | P0     | 菜单/权限管理               |
| dept   | `modules/system/dept/`   | P0     | 部门管理                    |
| dict   | `modules/system/dict/`   | P1     | 字典管理                    |
| config | `modules/system/config/` | P1     | 参数配置                    |
| notice | `modules/system/notice/` | P1     | 通知公告                    |
| log    | `modules/system/log/`    | P1     | 操作日志/登录日志           |

---

## 1. auth 模块

### API 接口

```
POST /api/auth/login          登录
POST /api/auth/logout         登出
POST /api/auth/refresh        刷新 token（Cookie）
GET  /api/auth/codes          获取权限码
```

### POST /api/auth/login

**请求：** `{ username: string, password: string }`

**响应：**

```json
{
  "code": 0,
  "data": { "accessToken": "eyJhbG..." },
  "error": null,
  "message": "ok"
}
```

**后端逻辑：**

1. 查询 `system_user`，`username` 匹配且 `deleted = 0`
2. `bcrypt.compare(password, user.password)`
3. 签发 accessToken（2h）+ refreshToken（HttpOnly Cookie，7d）
4. 更新 `login_ip` 和 `login_date`
5. 记录登录日志

### GET /api/auth/codes

**响应：**

```json
{
  "code": 0,
  "data": ["system:user:list", "system:user:create"],
  "error": null,
  "message": "ok"
}
```

**后端逻辑：**

1. 从 JWT 解析 userId
2. 用户 → 角色 → 菜单（type=2 按钮）→ 取 `permission` 字段
3. 超级管理员（id=1）返回 `["*:*:*"]`

---

## 2. user 模块

### 数据库表：`system_user`

| 字段        | 类型         | 说明                  |
| ----------- | ------------ | --------------------- |
| `id`        | bigint       | 主键                  |
| `username`  | varchar(30)  | 用户名（唯一）        |
| `password`  | varchar(100) | bcrypt 加密密码       |
| `nickname`  | varchar(30)  | 昵称                  |
| `dept_id`   | bigint       | 部门 ID               |
| `email`     | varchar(50)  | 邮箱                  |
| `mobile`    | varchar(11)  | 手机                  |
| `sex`       | tinyint      | 性别 0=男 1=女 2=未知 |
| `avatar`    | varchar(512) | 头像 URL              |
| `status`    | tinyint      | **0=启用 1=禁用**     |
| `tenant_id` | bigint       | 租户 ID               |

### Entity

```typescript
@Entity({ tableName: 'system_user' })
export class SystemUser extends BaseEntity {
  @Property({ length: 30 }) username!: string;
  @Property({ length: 100 }) password!: string;
  @Property({ length: 30 }) nickname!: string;
  @Property({ length: 500, nullable: true }) remark?: string;
  @Property({ type: 'bigint', nullable: true }) deptId?: number;
  @Property({ length: 50, default: '' }) email!: string;
  @Property({ length: 11, default: '' }) mobile!: string;
  @Property({ type: 'tinyint', default: 0 }) sex!: number;
  @Property({ length: 512, default: '' }) avatar!: string;
  @Property({ type: 'tinyint', default: 0 }) status!: number;
  @Property({ type: 'bigint', default: 0 }) tenantId!: number;
}
```

### API 接口

```
GET    /api/system/user/page           分页查询
GET    /api/system/user/get/:id        详情
POST   /api/system/user/create         创建
PUT    /api/system/user/update         更新
DELETE /api/system/user/delete/:id     删除
PUT    /api/system/user/update-status  修改状态
PUT    /api/system/user/update-password 修改密码
GET    /api/system/user/simple-list    简单列表（下拉选择用）
GET    /api/user/info                  获取当前用户信息（Vben 必需）
```

### GET /api/user/info — 关键接口

**响应：**

```json
{
  "code": 0,
  "data": {
    "userId": 1,
    "username": "admin",
    "realName": "管理员",
    "avatar": "",
    "roles": ["super"],
    "desc": "超级管理员",
    "homePath": "/dashboard"
  },
  "error": null,
  "message": "ok"
}
```

**注意：**

- `userId` 是 **number** 类型（不做 string 转换）
- `roles` 是角色 **code** 数组
- `realName` 取 `nickname` 字段

---

## 3. role 模块

### 数据库表：`system_role`

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | bigint | 主键 |
| `name` | varchar(30) | 角色名称 |
| `code` | varchar(100) | 角色标识（如 "admin"） |
| `sort` | int | 排序 |
| `data_scope` | tinyint | 数据范围 1=全部 2=自定义 3=本部门 4=本部门及以下 5=仅本人 |
| `status` | tinyint | **0=启用 1=禁用** |
| `remark` | varchar(500) | 备注 |

### 关联表

- `system_user_role` — 用户-角色关联（user_id, role_id）
- `system_role_menu` — 角色-菜单关联（role_id, menu_id）

### API 接口

```
GET    /api/system/role/page           分页查询
GET    /api/system/role/get/:id        详情（含 menuIds）
POST   /api/system/role/create         创建
PUT    /api/system/role/update         更新
DELETE /api/system/role/delete/:id     删除
GET    /api/system/role/simple-list    简单列表
```

---

## 4. menu 模块 — 关键模块

### 数据库表：`system_menu`

| 字段         | 类型         | 说明                              |
| ------------ | ------------ | --------------------------------- |
| `id`         | bigint       | 主键                              |
| `name`       | varchar(50)  | 路由名称（唯一）                  |
| `permission` | varchar(100) | 权限标识（如 "system:user:list"） |
| `type`       | tinyint      | **0=目录 1=菜单 2=按钮**          |
| `sort`       | int          | 排序                              |
| `parent_id`  | bigint       | 父级 ID（0=顶级）                 |
| `path`       | varchar(200) | 路由路径                          |
| `icon`       | varchar(100) | 图标                              |
| `component`  | varchar(255) | 组件路径                          |
| `status`     | tinyint      | **0=启用 1=禁用**                 |
| `visible`    | bit(1)       | 是否可见                          |

### API 接口

```
GET    /api/system/menu/list           列表（树形，管理用）
GET    /api/system/menu/get/:id        详情
POST   /api/system/menu/create         创建
PUT    /api/system/menu/update         更新
DELETE /api/system/menu/delete/:id     删除
GET    /api/system/menu/name-exists    名称是否存在
GET    /api/system/menu/path-exists    路径是否存在
GET    /api/menu/all                   前端路由菜单（Vben 格式）
```

### GET /api/system/menu/list — 管理用

返回数据库原始数据（树形），供菜单管理页面使用。**不做字段名转换。**

**响应：**

```json
{
  "code": 0,
  "data": [
    {
      "id": 2,
      "parentId": 0,
      "name": "System",
      "path": "/system",
      "type": 0,
      "status": 0,
      "permission": "",
      "icon": "carbon:settings",
      "sort": 9997,
      "meta": {
        "icon": "carbon:settings",
        "title": "system.title",
        "order": 9997
      },
      "children": [
        {
          "id": 201,
          "parentId": 2,
          "name": "SystemMenu",
          "path": "/system/menu",
          "type": 1,
          "status": 0,
          "permission": "system:menu:list",
          "icon": "carbon:menu",
          "component": "/system/menu/list",
          "meta": { "icon": "carbon:menu", "title": "system.menu.title" },
          "children": [
            {
              "id": 20101,
              "parentId": 201,
              "name": "SystemMenuCreate",
              "type": 2,
              "status": 0,
              "permission": "system:menu:create",
              "path": "",
              "component": "",
              "meta": { "title": "common.create" }
            }
          ]
        }
      ]
    }
  ],
  "error": null,
  "message": "ok"
}
```

### GET /api/menu/all — 前端路由用

返回当前用户的菜单树，前端用于生成路由。

**后端逻辑：**

1. 超级管理员 → 返回全部启用菜单（`status = 0`）
2. 普通用户 → 用户 → 角色 → 菜单（去重）
3. 只返回 `type = 0`（目录）和 `type = 1`（菜单）的项
4. 返回树形结构
5. **不做字段名转换**，前端自行处理 `type` 数字到类型的映射

**前端适配要点（需修改 Vben 前端）：**

- `type`: 数字 `0/1/2` → 前端用字典映射为 `catalog/menu/button`
- `status`: `0`=启用, `1`=禁用 → 前端适配
- `parentId` → 前端读 `parentId` 而非 `pid`
- `permission` → 前端读 `permission` 而非 `authCode`
- `id` → number 类型

---

## 5. dept 模块

### 数据库表：`system_dept`

| 字段        | 类型        | 说明              |
| ----------- | ----------- | ----------------- |
| `id`        | bigint      | 主键              |
| `name`      | varchar(30) | 部门名称          |
| `parent_id` | bigint      | 父级 ID（0=顶级） |
| `sort`      | int         | 排序              |
| `leader`    | varchar(20) | 负责人            |
| `phone`     | varchar(11) | 电话              |
| `email`     | varchar(50) | 邮箱              |
| `status`    | tinyint     | **0=启用 1=禁用** |

### API 接口

```
GET    /api/system/dept/list           列表（树形）
GET    /api/system/dept/get/:id        详情
POST   /api/system/dept/create         创建
PUT    /api/system/dept/update         更新
DELETE /api/system/dept/delete/:id     删除
GET    /api/system/dept/simple-list    简单列表
```

---

## 6. dict 模块

### 数据库表

- `system_dict_type` — 字典类型（id, name, type, status, remark）
- `system_dict_data` — 字典数据（id, dict_type, label, value, sort, status）

### API 接口

```
GET    /api/system/dict-type/page      字典类型分页
POST   /api/system/dict-type/create    创建字典类型
PUT    /api/system/dict-type/update    更新字典类型
DELETE /api/system/dict-type/delete/:id 删除字典类型

GET    /api/system/dict-data/list      字典数据列表（按 type 查询）
POST   /api/system/dict-data/create    创建字典数据
PUT    /api/system/dict-data/update    更新字典数据
DELETE /api/system/dict-data/delete/:id 删除字典数据
```

---

## 7. config 模块

### 数据库表：`system_config`

| 字段     | 类型         | 说明                  |
| -------- | ------------ | --------------------- |
| `id`     | bigint       | 主键                  |
| `name`   | varchar(100) | 参数名称              |
| `key`    | varchar(100) | 参数键名              |
| `value`  | varchar(500) | 参数键值              |
| `type`   | tinyint      | 系统内置（0=是 1=否） |
| `remark` | varchar(500) | 备注                  |

### API 接口

```
GET    /api/system/config/page         分页查询
GET    /api/system/config/key/:key     按 key 查询
POST   /api/system/config/create       创建
PUT    /api/system/config/update       更新
DELETE /api/system/config/delete/:id   删除
```

---

## 8. notice 模块

### API 接口

```
GET    /api/system/notice/page         分页查询
GET    /api/system/notice/get/:id      详情
POST   /api/system/notice/create       创建
PUT    /api/system/notice/update       更新
DELETE /api/system/notice/delete/:id   删除
```

---

## 9. log 模块

### 数据库表

- `system_operate_log` — 操作日志
- `system_login_log` — 登录日志

### API 接口

```
GET    /api/system/operate-log/page    操作日志分页
GET    /api/system/login-log/page      登录日志分页
```

---

## infra 模块

### 子模块

| 子模块 | 说明                         | 优先级 |
| ------ | ---------------------------- | ------ |
| file   | 文件上传（本地 + OSS）       | P1     |
| job    | 定时任务（@nestjs/schedule） | P2     |

### file API

```
POST   /api/infra/file/upload          上传文件
GET    /api/infra/file/:id             下载文件
```

---

## 前端 API 对接清单

| 前端文件 | 接口 | 后端路由 | 状态 |
| --- | --- | --- | --- |
| `api/core/auth.ts` | `loginApi` | `POST /api/auth/login` | P0 |
| `api/core/auth.ts` | `refreshTokenApi` | `POST /api/auth/refresh` | P0 |
| `api/core/auth.ts` | `logoutApi` | `POST /api/auth/logout` | P0 |
| `api/core/auth.ts` | `getAccessCodesApi` | `GET /api/auth/codes` | P0 |
| `api/core/user.ts` | `getUserInfoApi` | `GET /api/user/info` | P0 |
| `api/core/menu.ts` | `getAllMenusApi` | `GET /api/menu/all` | P0 |
| `api/system/menu.ts` | `getMenuList` | `GET /api/system/menu/list` | P0 |
| `api/system/menu.ts` | `createMenu` | `POST /api/system/menu/create` | P0 |
| `api/system/menu.ts` | `updateMenu` | `PUT /api/system/menu/update` | P0 |
| `api/system/menu.ts` | `deleteMenu` | `DELETE /api/system/menu/delete/:id` | P0 |

---

## 开发顺序

```
Step 1:  auth 模块（login/logout/refresh/codes）
         验证: web-antdv-next 能登录

Step 2:  /user/info + /menu/all
         验证: 登录后用户信息和菜单显示

Step 3:  system/menu CRUD + list
         验证: 菜单管理页面

Step 4:  system/user CRUD
         验证: 用户管理页面

Step 5:  system/role CRUD + 权限分配
         验证: 角色管理 + 权限生效

Step 6:  system/dept CRUD
         验证: 部门管理页面

Step 7:  system/dict CRUD
         验证: 字典管理页面

Step 8:  system/config + notice + log
         验证: 其他系统管理页面

Step 9:  infra/file 上传
         验证: 文件上传功能
```

**每步验证通过后再进入下一步。前端需要配合修改的点：**

1. `status` 字段：`0`=启用改为绿色标签，`1`=禁用改为红色标签
2. `type` 字段：数字 `0/1/2` 用字典映射显示
3. `parentId` 字段：读 `parentId` 而非 `pid`
4. `permission` 字段：读 `permission` 而非 `authCode`
5. `id` 字段：number 类型
