import type { VxeTableGridColumns } from '#/adapter/vxe-table';
import type { SystemMenuApi } from '#/api/system/menu';

export function getMenuTypeOptions() {
  return [
    {
      color: 'processing',
      label: '目录',
      value: 0,
    },
    { color: 'default', label: '菜单', value: 1 },
    { color: 'error', label: '按钮', value: 2 },
  ];
}

export function useColumns(
  onActionClick: (params: {
    code: string;
    row: SystemMenuApi.SystemMenu;
  }) => void,
): VxeTableGridColumns<SystemMenuApi.SystemMenu> {
  return [
    {
      align: 'left',
      field: 'name',
      fixed: 'left',
      title: '菜单名称',
      treeNode: true,
      width: 250,
    },
    {
      align: 'center',
      cellRender: { name: 'CellTag', options: getMenuTypeOptions() },
      field: 'type',
      title: '菜单类型',
      width: 100,
    },
    {
      field: 'permission',
      title: '权限标识',
      width: 200,
    },
    {
      align: 'left',
      field: 'path',
      title: '路由路径',
      width: 200,
    },
    {
      align: 'left',
      field: 'component',
      title: '组件路径',
      minWidth: 200,
    },
    {
      cellRender: { name: 'CellTag' },
      field: 'status',
      title: '状态',
      width: 100,
    },
    {
      align: 'right',
      cellRender: {
        attrs: {
          nameField: 'name',
          onClick: onActionClick,
        },
        name: 'CellOperation',
        options: [
          {
            code: 'append',
            text: '新增下级',
          },
          'edit',
          'delete',
        ],
      },
      field: 'operation',
      fixed: 'right',
      headerAlign: 'center',
      showOverflow: false,
      title: '操作',
      width: 200,
    },
  ];
}
