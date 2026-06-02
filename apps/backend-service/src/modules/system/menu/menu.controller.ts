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
  ApiQuery,
} from '@nestjs/swagger';
import { RequirePermission, CurrentUser } from '@vben/server';
import { SystemMenuService } from './menu.service.js';
import { CreateMenuDTO, UpdateMenuDTO } from './dto/menu.dto.js';

@ApiTags('菜单管理')
@Controller()
export class SystemMenuController {
  constructor(private readonly menuService: SystemMenuService) {}

  @Get('system/menu/list')
  @RequirePermission('system:menu:list')
  @ApiOperation({ summary: '获取菜单列表（树形）' })
  @ApiBearerAuth()
  async getList() {
    return this.menuService.getList();
  }

  @Get('system/menu/:id')
  @RequirePermission('system:menu:list')
  @ApiOperation({ summary: '获取菜单详情' })
  @ApiBearerAuth()
  @ApiParam({ name: 'id', description: '菜单ID' })
  async getById(@Param('id') id: number) {
    return this.menuService.getById(id);
  }

  @Post('system/menu/create')
  @RequirePermission('system:menu:create')
  @ApiOperation({ summary: '创建菜单' })
  @ApiBearerAuth()
  async create(@Body() dto: CreateMenuDTO) {
    await this.menuService.create(dto);
    return null;
  }

  @Put('system/menu/update')
  @RequirePermission('system:menu:update')
  @ApiOperation({ summary: '更新菜单' })
  @ApiBearerAuth()
  async update(@Body() dto: UpdateMenuDTO) {
    await this.menuService.update(dto);
    return null;
  }

  @Delete('system/menu/delete/:id')
  @RequirePermission('system:menu:delete')
  @ApiOperation({ summary: '删除菜单' })
  @ApiBearerAuth()
  @ApiParam({ name: 'id', description: '菜单ID' })
  async delete(@Param('id') id: number) {
    await this.menuService.delete(id);
    return null;
  }

  @Get('system/menu/name-exists')
  @RequirePermission('system:menu:list')
  @ApiOperation({ summary: '检查菜单名称是否存在' })
  @ApiBearerAuth()
  @ApiQuery({ name: 'name', required: true })
  @ApiQuery({ name: 'excludeId', required: false })
  async nameExists(
    @Query('name') name: string,
    @Query('excludeId') excludeId?: number,
  ) {
    return this.menuService.isNameExists(name, excludeId);
  }

  @Get('system/menu/path-exists')
  @RequirePermission('system:menu:list')
  @ApiOperation({ summary: '检查菜单路径是否存在' })
  @ApiBearerAuth()
  @ApiQuery({ name: 'path', required: true })
  @ApiQuery({ name: 'excludeId', required: false })
  async pathExists(
    @Query('path') path: string,
    @Query('excludeId') excludeId?: number,
  ) {
    return this.menuService.isPathExists(path, excludeId);
  }

  @Get('menu/all')
  @RequirePermission('')
  @ApiOperation({ summary: '获取当前用户的菜单树（前端路由用）' })
  @ApiBearerAuth()
  async getMenuAll(@CurrentUser('id') userId: number) {
    return this.menuService.getMenuTreeForUser(userId);
  }
}
