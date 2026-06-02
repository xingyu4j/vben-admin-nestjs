import { RequirePermission } from '@vben/server';

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

import {
  CreateNoticeDTO,
  QueryNoticeDTO,
  UpdateNoticeDTO,
} from './dto/notice.dto.js';
import { SystemNotice } from './notice.entity.js';
import { SystemNoticeService } from './notice.service.js';

@ApiTags('通知公告')
@Controller('system/notice')
export class SystemNoticeController {
  constructor(private readonly noticeService: SystemNoticeService) {}

  @ApiBearerAuth()
  @ApiOperation({ summary: '创建通知公告' })
  @Post('create')
  @RequirePermission('system:notice:create')
  async create(@Body() dto: CreateNoticeDTO) {
    await this.noticeService.create(dto);
    return null;
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '删除通知公告' })
  @ApiParam({ name: 'id', description: '公告ID' })
  @Delete('delete/:id')
  @RequirePermission('system:notice:delete')
  async delete(@Param('id') id: number) {
    await this.noticeService.delete(id);
    return null;
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '获取通知公告详情' })
  @ApiParam({ name: 'id', description: '公告ID' })
  @Get(':id')
  @RequirePermission('system:notice:query')
  async getById(@Param('id') id: number): Promise<null | SystemNotice> {
    return this.noticeService.getById(id);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '分页查询通知公告' })
  @Get('page')
  @RequirePermission('system:notice:list')
  async getPage(@Query() query: QueryNoticeDTO) {
    return this.noticeService.getPage(query);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '更新通知公告' })
  @Put('update')
  @RequirePermission('system:notice:update')
  async update(@Body() dto: UpdateNoticeDTO) {
    await this.noticeService.update(dto);
    return null;
  }
}
