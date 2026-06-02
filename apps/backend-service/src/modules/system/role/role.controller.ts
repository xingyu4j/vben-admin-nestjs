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

import { CreateRoleDTO, QueryRoleDTO, UpdateRoleDTO } from './dto/role.dto';
import { SystemRoleService } from './role.service';

@ApiTags('角色管理')
@Controller('system/role')
export class SystemRoleController {
  constructor(private readonly roleService: SystemRoleService) {}

  @ApiBearerAuth()
  @ApiOperation({ summary: '创建角色' })
  @Post('create')
  @RequirePermission('system:role:create')
  async create(@Body() dto: CreateRoleDTO) {
    await this.roleService.create(dto);
    return null;
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '删除角色' })
  @ApiParam({ name: 'id', description: '角色ID' })
  @Delete('delete/:id')
  @RequirePermission('system:role:delete')
  async delete(@Param('id') id: number) {
    await this.roleService.delete(id);
    return null;
  }

  @ApiBearerAuth()
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取角色详情' })
  @ApiParam({ name: 'id', description: '角色ID' })
  @Get('get/:id')
  @RequirePermission('system:role:query')
  async getById(@Param('id') id: number) {
    return this.roleService.getById(id);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '分页查询角色' })
  @Get('page')
  @RequirePermission('system:role:list')
  async getPage(@Query() query: QueryRoleDTO) {
    return this.roleService.getPage(query);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '获取角色简单列表' })
  @Get('simple-list')
  @RequirePermission('system:role:list')
  async getSimpleList() {
    return this.roleService.getSimpleList();
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '更新角色' })
  @Put('update')
  @RequirePermission('system:role:update')
  async update(@Body() dto: UpdateRoleDTO) {
    await this.roleService.update(dto);
    return null;
  }
}
