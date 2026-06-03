import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridColumns } from '#/adapter/vxe-table';

export function useFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'title',
      label: '公告标题',
      rules: 'required',
    },
    {
      component: 'RadioGroup',
      componentProps: {
        buttonStyle: 'solid',
        options: [
          { label: '通知', value: 0 },
          { label: '公告', value: 1 },
        ],
        optionType: 'button',
      },
      defaultValue: 0,
      fieldName: 'type',
      label: '公告类型',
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
      component: 'Textarea',
      fieldName: 'content',
      label: '内容',
    },
    {
      component: 'Textarea',
      fieldName: 'remark',
      label: '备注',
    },
  ];
}

export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'title',
      label: '公告标题',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: [
          { label: '通知', value: 0 },
          { label: '公告', value: 1 },
        ],
      },
      fieldName: 'type',
      label: '公告类型',
    },
    {
      component: 'RangePicker',
      fieldName: 'createTime',
      label: '创建时间',
    },
  ];
}

export function useColumns(): VxeTableGridColumns {
  return [
    {
      field: 'title',
      title: '公告标题',
      width: 200,
    },
    {
      cellRender: {
        name: 'CellTag',
        options: [
          { color: 'processing', label: '通知', value: 0 },
          { color: 'success', label: '公告', value: 1 },
        ],
      },
      field: 'type',
      title: '公告类型',
      width: 100,
    },
    {
      cellRender: { name: 'CellTag' },
      field: 'status',
      title: '状态',
      width: 100,
    },
    {
      field: 'createTime',
      title: '创建时间',
      width: 180,
    },
    {
      field: 'remark',
      minWidth: 100,
      title: '备注',
    },
    {
      align: 'center',
      field: 'operation',
      fixed: 'right',
      slots: { default: 'action' },
      title: '操作',
      width: 180,
    },
  ];
}
