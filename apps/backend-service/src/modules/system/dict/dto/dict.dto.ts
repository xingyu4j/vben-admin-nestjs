import { PageParam } from '@vben/server';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class QueryDictTypeDTO extends PageParam {
  @ApiPropertyOptional({ description: '字典名称' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: '状态 0=启用 1=禁用' })
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  status?: number;

  @ApiPropertyOptional({ description: '字典类型' })
  @IsOptional()
  @IsString()
  type?: string;
}

export class CreateDictTypeDTO {
  @ApiProperty({ description: '字典名称' })
  @IsNotEmpty({ message: '字典名称不能为空' })
  @IsString()
  name!: string;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  remark?: string;

  @ApiPropertyOptional({ description: '状态 0=启用 1=禁用', default: 0 })
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  status?: number;

  @ApiProperty({ description: '字典类型' })
  @IsNotEmpty({ message: '字典类型不能为空' })
  @IsString()
  type!: string;
}

export class UpdateDictTypeDTO extends CreateDictTypeDTO {
  @ApiProperty({ description: '字典类型ID' })
  @IsNotEmpty({ message: '字典类型ID不能为空' })
  @IsNumber()
  @Type(() => Number)
  id!: number;
}

export class CreateDictDataDTO {
  @ApiPropertyOptional({ description: '样式属性' })
  @IsOptional()
  @IsString()
  cssClass?: string;

  @ApiProperty({ description: '字典类型' })
  @IsNotEmpty({ message: '字典类型不能为空' })
  @IsString()
  dictType!: string;

  @ApiProperty({ description: '字典标签' })
  @IsNotEmpty({ message: '字典标签不能为空' })
  @IsString()
  label!: string;

  @ApiPropertyOptional({ description: '回显样式' })
  @IsOptional()
  @IsString()
  listClass?: string;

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

  @ApiProperty({ description: '字典值' })
  @IsNotEmpty({ message: '字典值不能为空' })
  @IsString()
  value!: string;
}

export class UpdateDictDataDTO extends CreateDictDataDTO {
  @ApiProperty({ description: '字典数据ID' })
  @IsNotEmpty({ message: '字典数据ID不能为空' })
  @IsNumber()
  @Type(() => Number)
  id!: number;
}
