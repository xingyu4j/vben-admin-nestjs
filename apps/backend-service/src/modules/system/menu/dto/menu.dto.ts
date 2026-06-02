import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  IsNumber,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateMenuDTO {
  @ApiProperty({ description: '菜单名称' })
  @IsString()
  @IsNotEmpty({ message: '菜单名称不能为空' })
  name!: string;

  @ApiPropertyOptional({ description: '权限标识' })
  @IsOptional()
  @IsString()
  permission?: string;

  @ApiProperty({ description: '类型 0=目录 1=菜单 2=按钮' })
  @Type(() => Number)
  @IsInt()
  type!: number;

  @ApiPropertyOptional({ description: '排序', default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  sort?: number;

  @ApiPropertyOptional({ description: '父级ID', default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  parentId?: number;

  @ApiPropertyOptional({ description: '路由路径' })
  @IsOptional()
  @IsString()
  path?: string;

  @ApiPropertyOptional({ description: '图标' })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiPropertyOptional({ description: '组件路径' })
  @IsOptional()
  @IsString()
  component?: string;

  @ApiPropertyOptional({ description: '状态 0=启用 1=禁用', default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  status?: number;

  @ApiPropertyOptional({ description: '是否可见', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  visible?: number;

  @ApiPropertyOptional({ description: '是否缓存' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  keepAlive?: number;

  @ApiPropertyOptional({ description: '菜单类型' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  menuType?: number;
}

export class UpdateMenuDTO extends CreateMenuDTO {
  @ApiProperty({ description: '菜单ID' })
  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty({ message: '菜单ID不能为空' })
  id!: number;
}
