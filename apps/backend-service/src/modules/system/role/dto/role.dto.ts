import { PageParam } from '@vben/server';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class QueryRoleDTO extends PageParam {
  @ApiPropertyOptional({ description: '角色标识' })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiPropertyOptional({ description: '角色名称' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: '状态 0=启用 1=禁用' })
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  status?: number;
}

export class CreateRoleDTO {
  @ApiProperty({ description: '角色标识' })
  @IsNotEmpty({ message: '角色标识不能为空' })
  @IsString()
  code!: string;

  @ApiPropertyOptional({
    description: '数据范围 1=全部 2=自定义 3=本部门 4=本部门及以下 5=仅本人',
    default: 1,
  })
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  dataScope?: number;

  @ApiPropertyOptional({
    description: '自定义数据范围的部门ID列表（dataScope=2时使用）',
    type: [Number],
  })
  @IsArray()
  @IsOptional()
  dataScopeDeptIds?: number[];

  @ApiPropertyOptional({ description: '菜单ID列表', type: [Number] })
  @IsArray()
  @IsOptional()
  menuIds?: number[];

  @ApiProperty({ description: '角色名称' })
  @IsNotEmpty({ message: '角色名称不能为空' })
  @IsString()
  name!: string;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  remark?: string;

  @ApiPropertyOptional({ description: '排序', default: 0 })
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  sort?: number;

  @ApiPropertyOptional({ description: '状态 0=启用 1=禁用', default: 0 })
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  status?: number;
}

export class UpdateRoleDTO extends CreateRoleDTO {
  @ApiProperty({ description: '角色ID' })
  @IsNotEmpty({ message: '角色ID不能为空' })
  @IsNumber()
  @Type(() => Number)
  id!: number;
}
