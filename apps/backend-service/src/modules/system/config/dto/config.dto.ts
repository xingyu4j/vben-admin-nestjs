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

export class QueryConfigDTO extends PageParam {
  @ApiPropertyOptional({ description: '参数键名' })
  @IsOptional()
  @IsString()
  key?: string;

  @ApiPropertyOptional({ description: '参数名称' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: '系统内置 0=是 1=否' })
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  type?: number;
}

export class CreateConfigDTO {
  @ApiProperty({ description: '参数键名' })
  @IsNotEmpty({ message: '参数键名不能为空' })
  @IsString()
  key!: string;

  @ApiProperty({ description: '参数名称' })
  @IsNotEmpty({ message: '参数名称不能为空' })
  @IsString()
  name!: string;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  remark?: string;

  @ApiPropertyOptional({ description: '系统内置 0=是 1=否', default: 0 })
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  type?: number;

  @ApiProperty({ description: '参数键值' })
  @IsNotEmpty({ message: '参数键值不能为空' })
  @IsString()
  value!: string;
}

export class UpdateConfigDTO extends CreateConfigDTO {
  @ApiProperty({ description: '参数ID' })
  @IsNotEmpty({ message: '参数ID不能为空' })
  @IsNumber()
  @Type(() => Number)
  id!: number;
}
