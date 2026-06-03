import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridColumns } from '#/adapter/vxe-table';

export function useFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'Input',
      fieldName: 'name',
      label: '参数名称',
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'key',
      label: '参数键名',
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'value',
      label: '参数键值',
      rules: 'required',
    },
    {
      component: 'RadioGroup',
      componentProps: {
        buttonStyle: 'solid',
        options: [
          { label: '是', value: 0 },
          { label: '否', value: 1 },
        ],
        optionType: 'button',
      },
      defaultValue: 1,
      fieldName: 'type',
      label: '系统内置',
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
      fieldName: 'name',
      label: '参数名称',
    },
    {
      component: 'Input',
      fieldName: 'key',
      label: '参数键名',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        options: [
          { label: '是', value: 0 },
          { label: '否', value: 1 },
        ],
      },
      fieldName: 'type',
      label: '系统内置',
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
      field: 'name',
      title: '参数名称',
      width: 150,
    },
    {
      field: 'key',
      title: '参数键名',
      width: 150,
    },
    {
      field: 'value',
      title: '参数键值',
      width: 200,
    },
    {
      cellRender: { name: 'CellTag' },
      field: 'type',
      title: '系统内置',
      width: 100,
    },
    {
      field: 'remark',
      minWidth: 100,
      title: '备注',
    },
    {
      field: 'createTime',
      title: '创建时间',
      width: 180,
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
