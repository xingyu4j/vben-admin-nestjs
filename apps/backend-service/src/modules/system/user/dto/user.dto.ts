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

export class QueryUserDTO extends PageParam {
  @ApiPropertyOptional({ description: '部门ID' })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  deptId?: number;

  @ApiPropertyOptional({ description: '手机号' })
  @IsOptional()
  @IsString()
  mobile?: string;

  @ApiPropertyOptional({ description: '昵称' })
  @IsOptional()
  @IsString()
  nickname?: string;

  @ApiPropertyOptional({ description: '状态 0=启用 1=禁用' })
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  status?: number;

  @ApiPropertyOptional({ description: '用户名' })
  @IsOptional()
  @IsString()
  username?: string;
}

export class CreateUserDTO {
  @ApiPropertyOptional({ description: '部门ID' })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  deptId?: number;

  @ApiPropertyOptional({ description: '邮箱' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({ description: '手机号' })
  @IsOptional()
  @IsString()
  mobile?: string;

  @ApiProperty({ description: '昵称' })
  @IsNotEmpty({ message: '昵称不能为空' })
  @IsString()
  nickname!: string;

  @ApiProperty({ description: '密码' })
  @IsNotEmpty({ message: '密码不能为空' })
  @IsString()
  password!: string;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  remark?: string;

  @ApiPropertyOptional({ description: '性别 0=男 1=女 2=未知' })
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  sex?: number;

  @ApiPropertyOptional({ description: '状态 0=启用 1=禁用' })
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  status?: number;

  @ApiProperty({ description: '用户名' })
  @IsNotEmpty({ message: '用户名不能为空' })
  @IsString()
  username!: string;
}

export class UpdateUserDTO extends CreateUserDTO {
  @ApiProperty({ description: '用户ID' })
  @IsNotEmpty({ message: '用户ID不能为空' })
  @IsNumber()
  @Type(() => Number)
  id!: number;
}
