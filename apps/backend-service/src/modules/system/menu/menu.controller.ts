import { CurrentUser, RequirePermission } from '@vben/server';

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
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

import { CreateMenuDTO, UpdateMenuDTO } from './dto/menu.dto.js';
import { SystemMenuService } from './menu.service.js';

@ApiTags('菜单管理')
@Controller()
export class SystemMenuController {
  constructor(private readonly menuService: SystemMenuService) {}

  @ApiBearerAuth()
  @ApiOperation({ summary: '创建菜单' })
  @Post('system/menu/create')
  @RequirePermission('system:menu:create')
  async create(@Body() dto: CreateMenuDTO) {
    await this.menuService.create(dto);
    return null;
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '删除菜单' })
  @ApiParam({ name: 'id', description: '菜单ID' })
  @Delete('system/menu/delete/:id')
  @RequirePermission('system:menu:delete')
  async delete(@Param('id') id: number) {
    await this.menuService.delete(id);
    return null;
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '获取菜单详情' })
  @ApiParam({ name: 'id', description: '菜单ID' })
  @Get('system/menu/:id')
  @RequirePermission('system:menu:list')
  async getById(@Param('id') id: number) {
    return this.menuService.getById(id);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '获取菜单列表（树形）' })
  @Get('system/menu/list')
  @RequirePermission('system:menu:list')
  async getList() {
    return this.menuService.getList();
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '获取当前用户的菜单树（前端路由用）' })
  @Get('menu/all')
  @RequirePermission('')
  async getMenuAll(@CurrentUser('id') userId: number) {
    return this.menuService.getMenuTreeForUser(userId);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '检查菜单名称是否存在' })
  @ApiQuery({ name: 'name', required: true })
  @ApiQuery({ name: 'excludeId', required: false })
  @Get('system/menu/name-exists')
  @RequirePermission('system:menu:list')
  async nameExists(
    @Query('name') name: string,
    @Query('excludeId') excludeId?: number,
  ) {
    return this.menuService.isNameExists(name, excludeId);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '检查菜单路径是否存在' })
  @ApiQuery({ name: 'path', required: true })
  @ApiQuery({ name: 'excludeId', required: false })
  @Get('system/menu/path-exists')
  @RequirePermission('system:menu:list')
  async pathExists(
    @Query('path') path: string,
    @Query('excludeId') excludeId?: number,
  ) {
    return this.menuService.isPathExists(path, excludeId);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '更新菜单' })
  @Put('system/menu/update')
  @RequirePermission('system:menu:update')
  async update(@Body() dto: UpdateMenuDTO) {
    await this.menuService.update(dto);
    return null;
  }
}
