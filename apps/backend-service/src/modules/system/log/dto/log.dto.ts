import { PageParam } from '@vben/server';

import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString } from 'class-validator';

export class QueryOperateLogDTO extends PageParam {
  @ApiPropertyOptional({ description: '操作类型 0=其他 1=新增 2=修改 3=删除' })
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  businessType?: number;

  @ApiPropertyOptional({ description: '操作人员' })
  @IsOptional()
  @IsString()
  operName?: string;

  @ApiPropertyOptional({ description: '状态 0=正常 1=异常' })
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  status?: number;

  @ApiPropertyOptional({ description: '系统模块' })
  @IsOptional()
  @IsString()
  title?: string;
}

export class QueryLoginLogDTO extends PageParam {
  @ApiPropertyOptional({ description: 'IP地址' })
  @IsOptional()
  @IsString()
  ipaddr?: string;

  @ApiPropertyOptional({ description: '状态 0=成功 1=失败' })
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  status?: number;

  @ApiPropertyOptional({ description: '用户账号' })
  @IsOptional()
  @IsString()
  username?: string;
}
