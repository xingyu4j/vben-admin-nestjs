import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateMenuDTO {
  @ApiPropertyOptional({ description: '组件路径' })
  @IsOptional()
  @IsString()
  component?: string;

  @ApiPropertyOptional({ description: '图标' })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiPropertyOptional({ description: '是否缓存' })
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  keepAlive?: number;

  @ApiPropertyOptional({ description: '菜单类型' })
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  menuType?: number;

  @ApiProperty({ description: '菜单名称' })
  @IsNotEmpty({ message: '菜单名称不能为空' })
  @IsString()
  name!: string;

  @ApiPropertyOptional({ description: '父级ID', default: 0 })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  parentId?: number;

  @ApiPropertyOptional({ description: '路由路径' })
  @IsOptional()
  @IsString()
  path?: string;

  @ApiPropertyOptional({ description: '权限标识' })
  @IsOptional()
  @IsString()
  permission?: string;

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

  @ApiPropertyOptional({ description: '显示名称（菜单标题）' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ description: '类型 0=目录 1=菜单 2=按钮' })
  @IsInt()
  @Type(() => Number)
  type!: number;

  @ApiPropertyOptional({ description: '是否可见', default: 1 })
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  visible?: number;
}

export class UpdateMenuDTO extends CreateMenuDTO {
  @ApiProperty({ description: '菜单ID' })
  @IsNotEmpty({ message: '菜单ID不能为空' })
  @IsNumber()
  @Type(() => Number)
  id!: number;
}
