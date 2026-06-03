import { requestClient } from '#/api/request';

export namespace SystemMenuApi {
  /** 菜单类型集合: 0=目录, 1=菜单, 2=按钮 */
  export const MenuTypeOptions = [
    { color: 'processing', label: '目录', value: 0 },
    { color: 'default', label: '菜单', value: 1 },
    { color: 'error', label: '按钮', value: 2 },
  ] as const;

  /** 系统菜单 */
  export interface SystemMenu {
    [key: string]: any;
    children?: SystemMenu[];
    component?: string;
    icon?: string;
    id: number;
    keepAlive?: number;
    menuType?: number;
    name: string;
    parentId: number;
    path: string;
    permission?: string;
    sort?: number;
    status: number;
    title?: string;
    type: number;
    visible?: number;
  }
}

/** 获取菜单列表（树形） */
async function getMenuList() {
  return requestClient.get<Array<SystemMenuApi.SystemMenu>>(
    '/system/menu/list',
  );
}

/** 检查菜单名称是否存在 */
async function isMenuNameExists(name: string, excludeId?: number) {
  return requestClient.get<boolean>('/system/menu/name-exists', {
    params: { excludeId, name },
  });
}

/** 检查菜单路径是否存在 */
async function isMenuPathExists(path: string, excludeId?: number) {
  return requestClient.get<boolean>('/system/menu/path-exists', {
    params: { excludeId, path },
  });
}

/** 创建菜单 */
async function createMenu(
  data: Omit<SystemMenuApi.SystemMenu, 'children' | 'id'>,
) {
  return requestClient.post('/system/menu/create', data);
}

/** 更新菜单 */
async function updateMenu(data: Omit<SystemMenuApi.SystemMenu, 'children'>) {
  return requestClient.put('/system/menu/update', data);
}

/** 删除菜单 */
async function deleteMenu(id: number) {
  return requestClient.delete(`/system/menu/delete/${id}`);
}

export {
  createMenu,
  deleteMenu,
  getMenuList,
  isMenuNameExists,
  isMenuPathExists,
  updateMenu,
};
