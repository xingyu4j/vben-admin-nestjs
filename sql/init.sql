-- =============================================================
-- Vben Admin NestJS 后端 — 数据库初始化脚本（建表 + 测试数据）
-- 数据库：MySQL 8.x   字符集：utf8mb4
-- 表结构由 MikroORM 实体生成（命名策略 underscored），与后端实体严格对齐。
--
-- 字段约定：
--   status   0=启用 1=禁用
--   deleted  0=正常 1=已删除（软删除，tinyint 而非 bit）
--   menu.type 0=目录 1=菜单 2=按钮
--
-- 测试账号：
--   admin / admin123   （id=1，超级管理员，权限码 *:*:*）
--   test  / admin123   （id=2，普通角色 common）
--
-- 用法：在目标库下整体执行本文件。
-- =============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- -------------------------------------------------------------
-- 1. 删除旧表（如存在）
-- -------------------------------------------------------------
DROP TABLE IF EXISTS `system_user_role`;
DROP TABLE IF EXISTS `system_role_menu`;
DROP TABLE IF EXISTS `system_user`;
DROP TABLE IF EXISTS `system_role`;
DROP TABLE IF EXISTS `system_menu`;
DROP TABLE IF EXISTS `system_dept`;
DROP TABLE IF EXISTS `system_dict_type`;
DROP TABLE IF EXISTS `system_dict_data`;
DROP TABLE IF EXISTS `system_config`;
DROP TABLE IF EXISTS `system_notice`;
DROP TABLE IF EXISTS `system_login_log`;
DROP TABLE IF EXISTS `system_operate_log`;
DROP TABLE IF EXISTS `api_access_log`;
DROP TABLE IF EXISTS `infra_file`;

-- -------------------------------------------------------------
-- 2. 建表（与 MikroORM 实体一致）
-- -------------------------------------------------------------

CREATE TABLE `system_user` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `create_by`   BIGINT NULL,
  `create_time` DATETIME NOT NULL DEFAULT NOW(),
  `deleted`     TINYINT NOT NULL DEFAULT 0,
  `update_by`   BIGINT NULL,
  `update_time` DATETIME NOT NULL DEFAULT NOW(),
  `avatar`      VARCHAR(512) NOT NULL DEFAULT '',
  `dept_id`     BIGINT NULL,
  `email`       VARCHAR(50) NOT NULL DEFAULT '',
  `mobile`      VARCHAR(11) NOT NULL DEFAULT '',
  `nickname`    VARCHAR(30) NOT NULL,
  `password`    VARCHAR(100) NOT NULL,
  `remark`      VARCHAR(500) NULL,
  `sex`         TINYINT NOT NULL DEFAULT 0,
  `status`      TINYINT NOT NULL DEFAULT 0,
  `tenant_id`   BIGINT NOT NULL DEFAULT 0,
  `username`    VARCHAR(30) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_user_username` (`username`)
) DEFAULT CHARACTER SET utf8mb4 ENGINE = InnoDB;

CREATE TABLE `system_role` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `create_by`   BIGINT NULL,
  `create_time` DATETIME NOT NULL DEFAULT NOW(),
  `deleted`     TINYINT NOT NULL DEFAULT 0,
  `update_by`   BIGINT NULL,
  `update_time` DATETIME NOT NULL DEFAULT NOW(),
  `code`                VARCHAR(100) NOT NULL,
  `data_scope`          TINYINT NOT NULL DEFAULT 1,
  `data_scope_dept_ids` JSON NULL,
  `name`                VARCHAR(30) NOT NULL,
  `remark`      VARCHAR(500) NULL,
  `sort`        INT NOT NULL DEFAULT 0,
  `status`      TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 ENGINE = InnoDB;

CREATE TABLE `system_menu` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `create_by`   BIGINT NULL,
  `create_time` DATETIME NOT NULL DEFAULT NOW(),
  `deleted`     TINYINT NOT NULL DEFAULT 0,
  `update_by`   BIGINT NULL,
  `update_time` DATETIME NOT NULL DEFAULT NOW(),
  `component`   VARCHAR(255) NULL,
  `icon`        VARCHAR(100) NULL,
  `keep_alive`  TINYINT NULL,
  `menu_type`   INT NULL,
  `name`        VARCHAR(50) NOT NULL,
  `parent_id`   BIGINT NOT NULL DEFAULT 0,
  `path`        VARCHAR(200) NOT NULL DEFAULT '',
  `permission`  VARCHAR(100) NULL,
  `sort`        INT NOT NULL DEFAULT 0,
  `status`      TINYINT NOT NULL DEFAULT 0,
  `title`       VARCHAR(50) NULL,
  `type`        TINYINT NOT NULL,
  `visible`     TINYINT NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 ENGINE = InnoDB;

CREATE TABLE `system_dept` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `create_by`   BIGINT NULL,
  `create_time` DATETIME NOT NULL DEFAULT NOW(),
  `deleted`     TINYINT NOT NULL DEFAULT 0,
  `update_by`   BIGINT NULL,
  `update_time` DATETIME NOT NULL DEFAULT NOW(),
  `email`       VARCHAR(50) NULL,
  `leader`      VARCHAR(20) NULL,
  `name`        VARCHAR(30) NOT NULL,
  `parent_id`   BIGINT NOT NULL DEFAULT 0,
  `phone`       VARCHAR(11) NULL,
  `sort`        INT NOT NULL DEFAULT 0,
  `status`      TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 ENGINE = InnoDB;

CREATE TABLE `system_dict_type` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `create_by`   BIGINT NULL,
  `create_time` DATETIME NOT NULL DEFAULT NOW(),
  `deleted`     TINYINT NOT NULL DEFAULT 0,
  `update_by`   BIGINT NULL,
  `update_time` DATETIME NOT NULL DEFAULT NOW(),
  `name`        VARCHAR(100) NOT NULL,
  `remark`      VARCHAR(500) NULL,
  `status`      TINYINT NOT NULL DEFAULT 0,
  `type`        VARCHAR(100) NOT NULL,
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 ENGINE = InnoDB;

CREATE TABLE `system_dict_data` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `create_by`   BIGINT NULL,
  `create_time` DATETIME NOT NULL DEFAULT NOW(),
  `deleted`     TINYINT NOT NULL DEFAULT 0,
  `update_by`   BIGINT NULL,
  `update_time` DATETIME NOT NULL DEFAULT NOW(),
  `css_class`   VARCHAR(100) NULL,
  `dict_type`   VARCHAR(100) NOT NULL,
  `label`       VARCHAR(100) NOT NULL,
  `list_class`  VARCHAR(100) NULL,
  `remark`      VARCHAR(500) NULL,
  `sort`        INT NOT NULL DEFAULT 0,
  `status`      TINYINT NOT NULL DEFAULT 0,
  `value`       VARCHAR(100) NOT NULL,
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 ENGINE = InnoDB;

CREATE TABLE `system_config` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `create_by`   BIGINT NULL,
  `create_time` DATETIME NOT NULL DEFAULT NOW(),
  `deleted`     TINYINT NOT NULL DEFAULT 0,
  `update_by`   BIGINT NULL,
  `update_time` DATETIME NOT NULL DEFAULT NOW(),
  `key`         VARCHAR(100) NOT NULL,
  `name`        VARCHAR(100) NOT NULL,
  `remark`      VARCHAR(500) NULL,
  `type`        TINYINT NOT NULL DEFAULT 0,
  `value`       VARCHAR(500) NOT NULL,
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 ENGINE = InnoDB;

CREATE TABLE `system_notice` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `create_by`   BIGINT NULL,
  `create_time` DATETIME NOT NULL DEFAULT NOW(),
  `deleted`     TINYINT NOT NULL DEFAULT 0,
  `update_by`   BIGINT NULL,
  `update_time` DATETIME NOT NULL DEFAULT NOW(),
  `content`     TEXT NULL,
  `remark`      VARCHAR(255) NULL,
  `status`      TINYINT NOT NULL DEFAULT 0,
  `title`       VARCHAR(50) NOT NULL,
  `type`        TINYINT NOT NULL,
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 ENGINE = InnoDB;

CREATE TABLE `system_login_log` (
  `id`             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `create_by`      BIGINT NULL,
  `create_time`    DATETIME NOT NULL DEFAULT NOW(),
  `deleted`        TINYINT NOT NULL DEFAULT 0,
  `update_by`      BIGINT NULL,
  `update_time`    DATETIME NOT NULL DEFAULT NOW(),
  `browser`        VARCHAR(50) NULL,
  `ipaddr`         VARCHAR(50) NULL,
  `login_location` VARCHAR(255) NULL,
  `login_time`     DATETIME NULL,
  `msg`            VARCHAR(255) NULL,
  `os`             VARCHAR(50) NULL,
  `status`         TINYINT NOT NULL DEFAULT 0,
  `username`       VARCHAR(50) NULL,
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 ENGINE = InnoDB;

CREATE TABLE `system_operate_log` (
  `id`             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `create_by`      BIGINT NULL,
  `create_time`    DATETIME NOT NULL DEFAULT NOW(),
  `deleted`        TINYINT NOT NULL DEFAULT 0,
  `update_by`      BIGINT NULL,
  `update_time`    DATETIME NOT NULL DEFAULT NOW(),
  `business_type`  TINYINT NOT NULL DEFAULT 0,
  `error_msg`      TEXT NULL,
  `json_result`    TEXT NULL,
  `method`         VARCHAR(200) NULL,
  `oper_ip`        VARCHAR(50) NULL,
  `oper_name`      VARCHAR(50) NULL,
  `oper_param`     TEXT NULL,
  `oper_time`      DATETIME NULL,
  `oper_url`       VARCHAR(255) NULL,
  `request_method` VARCHAR(10) NULL,
  `status`         TINYINT NOT NULL DEFAULT 0,
  `title`          VARCHAR(50) NULL,
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 ENGINE = InnoDB;

CREATE TABLE `system_role_menu` (
  `id`      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `menu_id` BIGINT NOT NULL,
  `role_id` BIGINT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_role_menu_role` (`role_id`)
) DEFAULT CHARACTER SET utf8mb4 ENGINE = InnoDB;

CREATE TABLE `system_user_role` (
  `id`      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `role_id` BIGINT NOT NULL,
  `user_id` BIGINT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_user_role_user` (`user_id`)
) DEFAULT CHARACTER SET utf8mb4 ENGINE = InnoDB;

CREATE TABLE `infra_file` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `create_by`   BIGINT NULL,
  `create_time` DATETIME NOT NULL DEFAULT NOW(),
  `deleted`     TINYINT NOT NULL DEFAULT 0,
  `update_by`   BIGINT NULL,
  `update_time` DATETIME NOT NULL DEFAULT NOW(),
  `mime_type`   VARCHAR(100) NULL,
  `name`        VARCHAR(200) NOT NULL,
  `path`        VARCHAR(512) NOT NULL,
  `size`        BIGINT NULL,
  `url`         VARCHAR(512) NULL,
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 ENGINE = InnoDB;

CREATE TABLE `api_access_log` (
  `id`               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `create_by`        BIGINT NULL,
  `create_time`      DATETIME NOT NULL DEFAULT NOW(),
  `deleted`          TINYINT NOT NULL DEFAULT 0,
  `update_by`        BIGINT NULL,
  `update_time`      DATETIME NOT NULL DEFAULT NOW(),
  `application_name` VARCHAR(64) NULL,
  `begin_time`       DATETIME NULL,
  `browser`          VARCHAR(128) NULL,
  `duration`         INT NULL,
  `end_time`         DATETIME NULL,
  `error_msg`        TEXT NULL,
  `ip`               VARCHAR(128) NULL,
  `os`               VARCHAR(128) NULL,
  `request_body`     TEXT NULL,
  `request_method`   VARCHAR(500) NULL,
  `request_url`      VARCHAR(500) NULL,
  `response_body`    TEXT NULL,
  `status_code`      INT NULL,
  `user_agent`       VARCHAR(500) NULL,
  `user_id`          BIGINT NULL,
  `user_name`        VARCHAR(128) NULL,
  PRIMARY KEY (`id`),
  KEY `idx_access_log_user_id` (`user_id`),
  KEY `idx_access_log_begin_time` (`begin_time`)
) DEFAULT CHARACTER SET utf8mb4 ENGINE = InnoDB;

-- -------------------------------------------------------------
-- 3. 测试数据
--    密码均为 admin123 的 bcrypt hash
-- -------------------------------------------------------------

-- 3.1 用户：admin(id=1 超管) / test(id=2 普通)
INSERT INTO `system_user`
  (`id`, `username`, `password`, `nickname`, `dept_id`, `email`, `mobile`, `sex`, `avatar`, `status`, `tenant_id`, `remark`)
VALUES
  (1, 'admin', '$2b$10$FOLJ4ASqfwWKqn6TRwtVXufrmqrBBbossExYOCHvFD/ln.bZvlJrS', '超级管理员', 1, 'admin@vben.pro', '15888888888', 1, '', 0, 1, '系统内置管理员'),
  (2, 'test',  '$2b$10$FOLJ4ASqfwWKqn6TRwtVXufrmqrBBbossExYOCHvFD/ln.bZvlJrS', '测试用户',   2, 'test@vben.pro',  '15666666666', 1, '', 0, 1, '普通权限测试账号');

-- 3.2 角色：super_admin(id=1) / common(id=2)
INSERT INTO `system_role`
  (`id`, `name`, `code`, `sort`, `data_scope`, `status`, `remark`)
VALUES
  (1, '超级管理员', 'super_admin', 1, 1, 0, '拥有所有权限'),
  (2, '普通角色',   'common',      2, 5, 0, '仅查看权限');

-- 3.3 用户-角色关联
INSERT INTO `system_user_role` (`user_id`, `role_id`) VALUES
  (1, 1),  -- admin → super_admin
  (2, 2);  -- test  → common

-- 3.4 部门
INSERT INTO `system_dept`
  (`id`, `name`, `parent_id`, `sort`, `leader`, `phone`, `email`, `status`)
VALUES
  (1, 'Vben 科技', 0, 0, '负责人', '15888888888', 'hq@vben.pro', 0),
  (2, '研发部',    1, 1, '研发主管', '15666666666', 'dev@vben.pro', 0),
  (3, '市场部',    1, 2, '市场主管', '15777777777', 'mkt@vben.pro', 0);

-- 3.5 菜单（type: 0=目录 1=菜单 2=按钮）
INSERT INTO `system_menu`
  (`id`, `name`, `title`, `permission`, `type`, `sort`, `parent_id`, `path`, `icon`, `component`, `status`, `visible`, `keep_alive`)
VALUES
  -- 顶级目录：系统管理
  (1,    'System',           '系统管理',   '',                     0, 1,  0,   '/system',        'lucide:settings',   '',                              0, 1, 1),
  -- 菜单：用户管理
  (100,  'SystemUser',       '用户管理',  'system:user:list',     1, 1,  1,   '/system/user',   'lucide:user',       '/system/user/list',             0, 1, 1),
  (101,  'SystemUserCreate', '新增用户',   'system:user:create',   2, 1,  100, '',               '',                  '',                              0, 1, NULL),
  (102,  'SystemUserUpdate', '编辑用户',   'system:user:update',   2, 2,  100, '',               '',                  '',                              0, 1, NULL),
  (103,  'SystemUserDelete', '删除用户',   'system:user:delete',   2, 3,  100, '',               '',                  '',                              0, 1, NULL),
  -- 菜单：角色管理
  (110,  'SystemRole',       '角色管理',   'system:role:list',     1, 2,  1,   '/system/role',   'lucide:user-cog',   '/system/role/list',             0, 1, 1),
  (111,  'SystemRoleCreate', '新增角色',   'system:role:create',   2, 1,  110, '',               '',                  '',                              0, 1, NULL),
  (112,  'SystemRoleUpdate', '编辑角色',   'system:role:update',   2, 2,  110, '',               '',                  '',                              0, 1, NULL),
  (113,  'SystemRoleDelete', '删除角色',   'system:role:delete',   2, 3,  110, '',               '',                  '',                              0, 1, NULL),
  -- 菜单：菜单管理
  (120,  'SystemMenu',       '菜单管理',   'system:menu:list',     1, 3,  1,   '/system/menu',   'lucide:menu',       '/system/menu/list',             0, 1, 1),
  (121,  'SystemMenuCreate', '新增菜单',   'system:menu:create',   2, 1,  120, '',               '',                  '',                              0, 1, NULL),
  (122,  'SystemMenuUpdate', '编辑菜单',   'system:menu:update',   2, 2,  120, '',               '',                  '',                              0, 1, NULL),
  (123,  'SystemMenuDelete', '删除菜单',   'system:menu:delete',   2, 3,  120, '',               '',                  '',                              0, 1, NULL),
  -- 菜单：部门管理
  (130,  'SystemDept',       '部门管理',   'system:dept:list',     1, 4,  1,   '/system/dept',   'lucide:building',   '/system/dept/list',             0, 1, 1),
  -- 菜单：字典管理
  (140,  'SystemDict',       '字典管理',   'system:dict:list',     1, 5,  1,   '/system/dict',   'lucide:book',       '/system/dict/list',             0, 1, 1),
  -- 菜单：参数配置
  (150,  'SystemConfig',     '参数配置',   'system:config:list',   1, 6,  1,   '/system/config', 'lucide:sliders',    '/system/config/list',           0, 1, 1),
  -- 菜单：通知公告
  (160,  'SystemNotice',     '通知公告',   'system:notice:list',   1, 7,  1,   '/system/notice', 'lucide:bell',       '/system/notice/list',           0, 1, 1);

-- 3.6 角色-菜单关联（common 角色仅授予“查看”菜单，不含按钮）
INSERT INTO `system_role_menu` (`role_id`, `menu_id`) VALUES
  (2, 1), (2, 100), (2, 110), (2, 120), (2, 130), (2, 140);
-- 注：super_admin(id=1) 在代码中走 *:*:* 全量逻辑，无需逐条关联。

-- 3.7 字典类型 + 字典数据（用户性别、启用状态）
INSERT INTO `system_dict_type` (`id`, `name`, `type`, `status`, `remark`) VALUES
  (1, '用户性别', 'system_user_sex',     0, '性别枚举'),
  (2, '启用状态', 'common_status',       0, '通用启用/禁用');

INSERT INTO `system_dict_data` (`dict_type`, `label`, `value`, `sort`, `status`, `css_class`, `list_class`) VALUES
  ('system_user_sex', '男',   '1', 1, 0, '', 'primary'),
  ('system_user_sex', '女',   '2', 2, 0, '', 'success'),
  ('system_user_sex', '未知', '0', 3, 0, '', 'info'),
  ('common_status',   '启用', '0', 1, 0, '', 'success'),
  ('common_status',   '禁用', '1', 2, 0, '', 'danger');

-- 3.8 参数配置
INSERT INTO `system_config` (`name`, `key`, `value`, `type`, `remark`) VALUES
  ('系统名称',      'sys.app.name',        'Vben Admin NestJS', 0, '内置参数'),
  ('用户初始密码',  'sys.user.init.password', 'admin123',        0, '新建用户默认密码');

-- 3.9 通知公告（type: 1=通知 2=公告）
INSERT INTO `system_notice` (`title`, `content`, `type`, `status`, `remark`) VALUES
  ('系统上线通知', '<p>Vben Admin NestJS 后端已上线。</p>', 1, 0, ''),
  ('停机维护公告', '<p>本周日凌晨 2:00-4:00 例行维护。</p>',  2, 0, '');

SET FOREIGN_KEY_CHECKS = 1;

-- =============================================================
-- 完成。验证：
--   POST /api/auth/login  {"username":"admin","password":"admin123"}
--   GET  /api/user/info   (Bearer accessToken)
--   GET  /api/auth/codes
--   GET  /api/menu/all
-- =============================================================
