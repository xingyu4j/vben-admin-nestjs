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

export class QueryNoticeDTO extends PageParam {
  @ApiPropertyOptional({ description: '公告标题' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ description: '公告类型 0=通知 1=公告' })
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  type?: number;
}

export class CreateNoticeDTO {
  @ApiPropertyOptional({ description: '公告内容' })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  remark?: string;

  @ApiPropertyOptional({ description: '状态 0=启用 1=禁用', default: 0 })
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  status?: number;

  @ApiProperty({ description: '公告标题' })
  @IsNotEmpty({ message: '公告标题不能为空' })
  @IsString()
  title!: string;

  @ApiProperty({ description: '公告类型 0=通知 1=公告' })
  @IsInt()
  @IsNotEmpty({ message: '公告类型不能为空' })
  @Type(() => Number)
  type!: number;
}

export class UpdateNoticeDTO extends CreateNoticeDTO {
  @ApiProperty({ description: '公告ID' })
  @IsNotEmpty({ message: '公告ID不能为空' })
  @IsNumber()
  @Type(() => Number)
  id!: number;
}
