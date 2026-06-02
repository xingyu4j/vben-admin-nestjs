import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { RequirePermission } from '@vben/server';
import { SystemDeptService } from './dept.service.js';
import { CreateDeptDTO, UpdateDeptDTO } from './dto/dept.dto.js';

@ApiTags('部门管理')
@Controller('system/dept')
export class SystemDeptController {
  constructor(private readonly deptService: SystemDeptService) {}

  @Get('list')
  @RequirePermission('system:dept:list')
  @ApiOperation({ summary: '获取部门列表（树形）' })
  @ApiBearerAuth()
  async getList() {
    return this.deptService.getList();
  }

  @Get('simple-list')
  @RequirePermission('system:dept:list')
  @ApiOperation({ summary: '获取部门简单列表' })
  @ApiBearerAuth()
  async getSimpleList() {
    return this.deptService.getSimpleList();
  }

  @Get(':id')
  @RequirePermission('system:dept:query')
  @ApiOperation({ summary: '获取部门详情' })
  @ApiBearerAuth()
  @ApiParam({ name: 'id', description: '部门ID' })
  async getById(@Param('id') id: number) {
    return this.deptService.getById(id);
  }

  @Post('create')
  @RequirePermission('system:dept:create')
  @ApiOperation({ summary: '创建部门' })
  @ApiBearerAuth()
  async create(@Body() dto: CreateDeptDTO) {
    await this.deptService.create(dto);
    return null;
  }

  @Put('update')
  @RequirePermission('system:dept:update')
  @ApiOperation({ summary: '更新部门' })
  @ApiBearerAuth()
  async update(@Body() dto: UpdateDeptDTO) {
    await this.deptService.update(dto);
    return null;
  }

  @Delete('delete/:id')
  @RequirePermission('system:dept:delete')
  @ApiOperation({ summary: '删除部门' })
  @ApiBearerAuth()
  @ApiParam({ name: 'id', description: '部门ID' })
  async delete(@Param('id') id: number) {
    await this.deptService.delete(id);
    return null;
  }
}
