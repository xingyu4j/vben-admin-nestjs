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
import { RequirePermission, CurrentUser } from '@vben/server';
import { SystemUserService } from './user.service.js';
import { QueryUserDTO, CreateUserDTO, UpdateUserDTO } from './dto/user.dto.js';

@ApiTags('用户管理')
@Controller()
export class SystemUserController {
  constructor(private readonly userService: SystemUserService) {}

  @Get('system/user/page')
  @RequirePermission('system:user:list')
  @ApiOperation({ summary: '分页查询用户' })
  @ApiBearerAuth()
  async getPage(@Query() query: QueryUserDTO) {
    return this.userService.getPage(query);
  }

  @Get('system/user/:id')
  @RequirePermission('system:user:query')
  @ApiOperation({ summary: '获取用户详情' })
  @ApiBearerAuth()
  @ApiParam({ name: 'id', description: '用户ID' })
  async getById(@Param('id') id: number) {
    return this.userService.getById(id);
  }

  @Post('system/user/create')
  @RequirePermission('system:user:create')
  @ApiOperation({ summary: '创建用户' })
  @ApiBearerAuth()
  async create(@Body() dto: CreateUserDTO) {
    await this.userService.create(dto);
    return null;
  }

  @Put('system/user/update')
  @RequirePermission('system:user:update')
  @ApiOperation({ summary: '更新用户' })
  @ApiBearerAuth()
  async update(@Body() dto: UpdateUserDTO) {
    await this.userService.update(dto);
    return null;
  }

  @Delete('system/user/delete/:id')
  @RequirePermission('system:user:delete')
  @ApiOperation({ summary: '删除用户' })
  @ApiBearerAuth()
  @ApiParam({ name: 'id', description: '用户ID' })
  async delete(@Param('id') id: number) {
    await this.userService.delete(id);
    return null;
  }

  @Get('user/info')
  @RequirePermission('')
  @ApiOperation({ summary: '获取当前用户信息' })
  @ApiBearerAuth()
  async getUserInfo(@CurrentUser('id') userId: number) {
    return this.userService.getUserInfo(userId);
  }
}
