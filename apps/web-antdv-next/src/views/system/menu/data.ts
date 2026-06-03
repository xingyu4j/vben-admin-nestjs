import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridColumns } from '#/adapter/vxe-table';
import type { SystemMenuApi } from '#/api/system/menu';

import { h } from 'vue';

import { IconifyIcon } from '@vben/icons';
import { getPopupContainer } from '@vben/utils';

import { z } from '#/adapter/form';
import {
  getMenuList,
  isMenuNameExists,
  isMenuPathExists,
} from '#/api/system/menu';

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

export function useFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'RadioGroup',
      componentProps: {
        buttonStyle: 'solid',
        options: getMenuTypeOptions(),
        optionType: 'button',
      },
      defaultValue: 1,
      fieldName: 'type',
      formItemClass: 'col-span-2 md:col-span-2',
      label: '菜单类型',
    },
    {
      component: 'Input',
      fieldName: 'name',
      label: '菜单名称',
      dependencies: {
        rules: (values) => {
          return z
            .string()
            .min(2, '菜单名称至少2个字符')
            .max(30, '菜单名称最多30个字符')
            .refine(
              async (value: string) => {
                return !(await isMenuNameExists(value, values?.id));
              },
              (value) => ({
                message: `菜单名称 ${value} 已存在`,
              }),
            );
        },
        triggerFields: ['type'],
      },
    },
    {
      component: 'Input',
      fieldName: 'title',
      label: '显示名称',
      rules: z
        .string()
        .min(1, '显示名称至少1个字符')
        .max(50, '显示名称最多50个字符'),
    },
    {
      component: 'ApiTreeSelect',
      componentProps: {
        api: getMenuList,
        class: 'w-full',
        filterTreeNode(input: string, node: any) {
          if (!input || input.length === 0) {
            return true;
          }
          const title: string = node.title ?? '';
          if (!title) return false;
          return title.includes(input);
        },
        getPopupContainer,
        labelField: 'title',
        showSearch: true,
        treeDefaultExpandAll: true,
        valueField: 'id',
        childrenField: 'children',
      },
      fieldName: 'parentId',
      label: '上级菜单',
      renderComponentContent() {
        return {
          title({ label, icon }: { icon?: string; label: string }) {
            const coms = [];
            if (!label) return '';
            if (icon) {
              coms.push(h(IconifyIcon, { class: 'size-4', icon }));
            }
            coms.push(h('span', { class: '' }, label || ''));
            return h('div', { class: 'flex items-center gap-1' }, coms);
          },
        };
      },
    },
    {
      component: 'Input',
      fieldName: 'path',
      label: '路由路径',
      dependencies: {
        show: (values) => {
          return [0, 1].includes(values.type);
        },
        rules: (values) => {
          return z
            .string()
            .min(2, '路由路径至少2个字符')
            .max(100, '路由路径最多100个字符')
            .refine((value: string) => {
              return value.startsWith('/');
            }, '路由路径必须以 / 开头')
            .refine(
              async (value: string) => {
                return !(await isMenuPathExists(value, values?.id));
              },
              (value) => ({
                message: `路由路径 ${value} 已存在`,
              }),
            );
        },
        triggerFields: ['type'],
      },
    },
    {
      component: 'AutoComplete',
      componentProps: {
        allowClear: true,
        class: 'w-full',
        filterOption(input: string, option: { value: string }) {
          return option.value.toLowerCase().includes(input.toLowerCase());
        },
        options: [],
      },
      dependencies: {
        rules: (values) => {
          return values.type === 1 ? 'required' : null;
        },
        show: (values) => {
          return values.type === 1;
        },
        triggerFields: ['type'],
      },
      fieldName: 'component',
      label: '组件路径',
    },
    {
      component: 'Input',
      dependencies: {
        show: (values) => {
          return [0, 1, 2].includes(values.type);
        },
        triggerFields: ['type'],
      },
      fieldName: 'permission',
      label: '权限标识',
    },
    {
      component: 'IconPicker',
      componentProps: {
        prefix: 'carbon',
      },
      dependencies: {
        show: (values) => {
          return [0, 1].includes(values.type);
        },
        triggerFields: ['type'],
      },
      fieldName: 'icon',
      label: '图标',
    },
    {
      component: 'InputNumber',
      componentProps: {
        class: 'w-full',
        min: 0,
      },
      defaultValue: 0,
      fieldName: 'sort',
      label: '排序',
    },
    {
      component: 'RadioGroup',
      componentProps: {
        buttonStyle: 'solid',
        options: [
          { label: '启用', value: 0 },
          { label: '禁用', value: 1 },
        ],
        optionType: 'button',
      },
      defaultValue: 0,
      fieldName: 'status',
      label: '状态',
    },
    {
      component: 'RadioGroup',
      componentProps: {
        buttonStyle: 'solid',
        options: [
          { label: '显示', value: 1 },
          { label: '隐藏', value: 0 },
        ],
        optionType: 'button',
      },
      defaultValue: 1,
      dependencies: {
        show: (values) => {
          return [0, 1].includes(values.type);
        },
        triggerFields: ['type'],
      },
      fieldName: 'visible',
      label: '是否可见',
    },
    {
      component: 'Checkbox',
      dependencies: {
        show: (values) => {
          return values.type === 1;
        },
        triggerFields: ['type'],
      },
      fieldName: 'keepAlive',
      renderComponentContent() {
        return {
          default: () => '是否缓存',
        };
      },
    },
  ];
}

export function useColumns(): VxeTableGridColumns<SystemMenuApi.SystemMenu> {
  return [
    {
      align: 'left',
      field: 'title',
      fixed: 'left',
      title: '菜单名称',
      treeNode: true,
      width: 200,
    },
    {
      align: 'left',
      field: 'name',
      title: '路由名称',
      width: 160,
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
      field: 'operation',
      fixed: 'right',
      headerAlign: 'center',
      showOverflow: false,
      slots: { default: 'action' },
      title: '操作',
      width: 200,
    },
  ];
}
