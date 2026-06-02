import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class PageParam {
  @ApiPropertyOptional({ default: 1 })
  @IsInt()
  @IsOptional()
  @Min(1)
  @Type(() => Number)
  pageNo: number = 1;

  @ApiPropertyOptional({ default: 10 })
  @IsInt()
  @IsOptional()
  @Max(200)
  @Min(1)
  @Type(() => Number)
  pageSize: number = 10;
}
