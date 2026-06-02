import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { RequirePermission } from '@vben/server';
import { SystemRoleService } from './role.service.js';
import { QueryRoleDTO, CreateRoleDTO, UpdateRoleDTO } from './dto/role.dto.js';

@ApiTags('角色管理')
@Controller('system/role')
export class SystemRoleController {
  constructor(private readonly roleService: SystemRoleService) {}

  @Get('page')
  @RequirePermission('system:role:list')
  @ApiOperation({ summary: '分页查询角色' })
  @ApiBearerAuth()
  async getPage(@Query() query: QueryRoleDTO) {
    return this.roleService.getPage(query);
  }

  @Get('simple-list')
  @RequirePermission('system:role:list')
  @ApiOperation({ summary: '获取角色简单列表' })
  @ApiBearerAuth()
  async getSimpleList() {
    return this.roleService.getSimpleList();
  }

  @Get(':id')
  @RequirePermission('system:role:query')
  @ApiOperation({ summary: '获取角色详情' })
  @ApiBearerAuth()
  @ApiParam({ name: 'id', description: '角色ID' })
  async getById(@Param('id') id: number) {
    return this.roleService.getById(id);
  }

  @Post('create')
  @RequirePermission('system:role:create')
  @ApiOperation({ summary: '创建角色' })
  @ApiBearerAuth()
  async create(@Body() dto: CreateRoleDTO) {
    await this.roleService.create(dto);
    return null;
  }

  @Put('update')
  @RequirePermission('system:role:update')
  @ApiOperation({ summary: '更新角色' })
  @ApiBearerAuth()
  async update(@Body() dto: UpdateRoleDTO) {
    await this.roleService.update(dto);
    return null;
  }

  @Delete('delete/:id')
  @RequirePermission('system:role:delete')
  @ApiOperation({ summary: '删除角色' })
  @ApiBearerAuth()
  @ApiParam({ name: 'id', description: '角色ID' })
  async delete(@Param('id') id: number) {
    await this.roleService.delete(id);
    return null;
  }
}
