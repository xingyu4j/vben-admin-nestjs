import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateDeptDTO {
  @ApiPropertyOptional({ description: '邮箱' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({ description: '负责人' })
  @IsOptional()
  @IsString()
  leader?: string;

  @ApiProperty({ description: '部门名称' })
  @IsNotEmpty({ message: '部门名称不能为空' })
  @IsString()
  name!: string;

  @ApiPropertyOptional({ description: '父级ID', default: 0 })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  parentId?: number;

  @ApiPropertyOptional({ description: '联系电话' })
  @IsOptional()
  @IsString()
  phone?: string;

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

export class UpdateDeptDTO extends CreateDeptDTO {
  @ApiProperty({ description: '部门ID' })
  @IsNotEmpty({ message: '部门ID不能为空' })
  @IsNumber()
  @Type(() => Number)
  id!: number;
}
