import { RequirePermission } from '@vben/server';

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

import { SystemDeptService } from './dept.service.js';
import { CreateDeptDTO, UpdateDeptDTO } from './dto/dept.dto.js';

@ApiTags('部门管理')
@Controller('system/dept')
export class SystemDeptController {
  constructor(private readonly deptService: SystemDeptService) {}

  @ApiBearerAuth()
  @ApiOperation({ summary: '创建部门' })
  @Post('create')
  @RequirePermission('system:dept:create')
  async create(@Body() dto: CreateDeptDTO) {
    await this.deptService.create(dto);
    return null;
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '删除部门' })
  @ApiParam({ name: 'id', description: '部门ID' })
  @Delete('delete/:id')
  @RequirePermission('system:dept:delete')
  async delete(@Param('id') id: number) {
    await this.deptService.delete(id);
    return null;
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '获取部门详情' })
  @ApiParam({ name: 'id', description: '部门ID' })
  @Get(':id')
  @RequirePermission('system:dept:query')
  async getById(@Param('id') id: number) {
    return this.deptService.getById(id);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '获取部门列表（树形）' })
  @Get('list')
  @RequirePermission('system:dept:list')
  async getList() {
    return this.deptService.getList();
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '获取部门简单列表' })
  @Get('simple-list')
  @RequirePermission('system:dept:list')
  async getSimpleList() {
    return this.deptService.getSimpleList();
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '更新部门' })
  @Put('update')
  @RequirePermission('system:dept:update')
  async update(@Body() dto: UpdateDeptDTO) {
    await this.deptService.update(dto);
    return null;
  }
}
