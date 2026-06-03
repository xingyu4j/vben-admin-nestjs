<script lang="ts" setup>
import type { VbenFormSchema } from '#/adapter/form';
import type { SystemMenuApi } from '#/api/system/menu';

import { computed, h, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';
import { getPopupContainer } from '@vben/utils';

import { breakpointsTailwind, useBreakpoints } from '@vueuse/core';

import { useVbenForm, z } from '#/adapter/form';
import {
  createMenu,
  getMenuList,
  isMenuNameExists,
  isMenuPathExists,
  updateMenu,
} from '#/api/system/menu';

import { getMenuTypeOptions } from '../data';

const emit = defineEmits<{
  success: [];
}>();
const formData = ref<SystemMenuApi.SystemMenu>();

const schema: VbenFormSchema[] = [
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
    rules: z
      .string()
      .min(2, '菜单名称至少2个字符')
      .max(30, '菜单名称最多30个字符')
      .refine(
        async (value: string) => {
          return !(await isMenuNameExists(value, formData.value?.id));
        },
        (value) => ({
          message: `菜单名称 ${value} 已存在`,
        }),
      ),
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
      triggerFields: ['type'],
    },
    rules: z
      .string()
      .min(2, '路由路径至少2个字符')
      .max(100, '路由路径最多100个字符')
      .refine((value: string) => {
        return value.startsWith('/');
      }, '路由路径必须以 / 开头')
      .refine(
        async (value: string) => {
          return !(await isMenuPathExists(value, formData.value?.id));
        },
        (value) => ({
          message: `路由路径 ${value} 已存在`,
        }),
      ),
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

const breakpoints = useBreakpoints(breakpointsTailwind);
const isHorizontal = computed(() => breakpoints.greaterOrEqual('md').value);

const [Form, formApi] = useVbenForm({
  commonConfig: {
    colon: true,
    formItemClass: 'col-span-2 md:col-span-1',
  },
  schema,
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2 gap-x-4',
});
const [Drawer, drawerApi] = useVbenDrawer({
  onConfirm: onSubmit,
  onOpenChange(isOpen) {
    if (isOpen) {
      const data = drawerApi.getData<SystemMenuApi.SystemMenu>();
      if (data?.id) {
        formData.value = data;
        formApi.setValues(formData.value);
      } else if (data?.parentId) {
        // 新增下级
        formData.value = undefined;
        formApi.resetForm();
        formApi.setValues({ parentId: data.parentId });
      } else {
        formData.value = undefined;
        formApi.resetForm();
      }
    }
  },
});

async function onSubmit() {
  const { valid } = await formApi.validate();
  if (valid) {
    drawerApi.lock();
    const data =
      await formApi.getValues<
        Omit<SystemMenuApi.SystemMenu, 'children' | 'id'>
      >();
    // keepAlive: checkbox returns boolean, convert to number
    if (typeof data.keepAlive === 'boolean') {
      (data as any).keepAlive = data.keepAlive ? 1 : 0;
    }
    try {
      await (formData.value?.id
        ? updateMenu({ ...data, id: formData.value.id })
        : createMenu(data));
      drawerApi.close();
      emit('success');
    } finally {
      drawerApi.unlock();
    }
  }
}
const getDrawerTitle = computed(() =>
  formData.value?.id ? '编辑菜单' : '新增菜单',
);
</script>
<template>
  <Drawer class="w-full max-w-200" :title="getDrawerTitle">
    <Form class="mx-4" :layout="isHorizontal ? 'horizontal' : 'vertical'" />
  </Drawer>
</template>
