import { RequirePermission } from '@vben/server';

import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { QueryLoginLogDTO, QueryOperateLogDTO } from './dto/log.dto.js';
import { SystemLogService } from './log.service.js';

@ApiTags('日志管理')
@Controller('system')
export class SystemLogController {
  constructor(private readonly logService: SystemLogService) {}

  @ApiBearerAuth()
  @ApiOperation({ summary: '分页查询登录日志' })
  @Get('login-log/page')
  @RequirePermission('system:login-log:list')
  async getLoginLogPage(@Query() query: QueryLoginLogDTO) {
    return this.logService.getLoginLogPage(query);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '分页查询操作日志' })
  @Get('operate-log/page')
  @RequirePermission('system:operate-log:list')
  async getOperateLogPage(@Query() query: QueryOperateLogDTO) {
    return this.logService.getOperateLogPage(query);
  }
}
