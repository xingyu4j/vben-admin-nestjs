export interface ErrorCode {
  code: number;
  msg: string;
}

export const GlobalErrorCode = {
  SUCCESS: { code: 0, msg: 'success' },
  BAD_REQUEST: { code: -1, msg: '请求参数不正确' },
  UNAUTHORIZED: { code: -1, msg: '账号未登录' },
  FORBIDDEN: { code: -1, msg: '没有该操作权限' },
  NOT_FOUND: { code: -1, msg: '请求不存在' },
  INTERNAL_SERVER_ERROR: { code: -1, msg: '系统异常' },
  SYSTEM_USER_NOT_EXISTS: { code: 1_001_001, msg: '用户不存在' },
  SYSTEM_USER_PASSWORD_ERROR: { code: 1_001_002, msg: '用户密码不正确' },
  SYSTEM_USER_DISABLED: { code: 1_001_003, msg: '用户已被禁用' },
  SYSTEM_ROLE_NOT_EXISTS: { code: 1_001_020, msg: '角色不存在' },
  SYSTEM_DEPT_NOT_EXISTS: { code: 1_001_030, msg: '部门不存在' },
} as const;
