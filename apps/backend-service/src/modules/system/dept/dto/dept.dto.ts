import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  IsNumber,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateDeptDTO {
  @ApiProperty({ description: '部门名称' })
  @IsString()
  @IsNotEmpty({ message: '部门名称不能为空' })
  name!: string;

  @ApiPropertyOptional({ description: '父级ID', default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  parentId?: number;

  @ApiPropertyOptional({ description: '排序', default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  sort?: number;

  @ApiPropertyOptional({ description: '负责人' })
  @IsOptional()
  @IsString()
  leader?: string;

  @ApiPropertyOptional({ description: '联系电话' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ description: '邮箱' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({ description: '状态 0=启用 1=禁用', default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  status?: number;
}

export class UpdateDeptDTO extends CreateDeptDTO {
  @ApiProperty({ description: '部门ID' })
  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty({ message: '部门ID不能为空' })
  id!: number;
}
