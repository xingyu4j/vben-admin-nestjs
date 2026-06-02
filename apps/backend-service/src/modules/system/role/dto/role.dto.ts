import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  IsNumber,
  IsArray,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { PageParam } from '@vben/server';

export class QueryRoleDTO extends PageParam {
  @ApiPropertyOptional({ description: '角色名称' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: '角色标识' })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiPropertyOptional({ description: '状态 0=启用 1=禁用' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  status?: number;
}

export class CreateRoleDTO {
  @ApiProperty({ description: '角色名称' })
  @IsString()
  @IsNotEmpty({ message: '角色名称不能为空' })
  name!: string;

  @ApiProperty({ description: '角色标识' })
  @IsString()
  @IsNotEmpty({ message: '角色标识不能为空' })
  code!: string;

  @ApiPropertyOptional({ description: '排序', default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  sort?: number;

  @ApiPropertyOptional({
    description: '数据范围 1=全部 2=自定义 3=本部门 4=本部门及以下 5=仅本人',
    default: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  dataScope?: number;

  @ApiPropertyOptional({ description: '状态 0=启用 1=禁用', default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  status?: number;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  remark?: string;

  @ApiPropertyOptional({ description: '菜单ID列表', type: [Number] })
  @IsOptional()
  @IsArray()
  menuIds?: number[];
}

export class UpdateRoleDTO extends CreateRoleDTO {
  @ApiProperty({ description: '角色ID' })
  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty({ message: '角色ID不能为空' })
  id!: number;
}
