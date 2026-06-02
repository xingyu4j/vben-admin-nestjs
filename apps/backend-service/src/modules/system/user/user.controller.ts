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
  ApiTags,
} from '@nestjs/swagger';

import { CreateUserDTO, QueryUserDTO, UpdateUserDTO } from './dto/user.dto';
import { SystemUserService } from './user.service';

@ApiTags('用户管理')
@Controller()
export class SystemUserController {
  constructor(private readonly userService: SystemUserService) {}

  @ApiBearerAuth()
  @ApiOperation({ summary: '创建用户' })
  @Post('system/user/create')
  @RequirePermission('system:user:create')
  async create(@Body() dto: CreateUserDTO) {
    await this.userService.create(dto);
    return null;
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '删除用户' })
  @ApiParam({ name: 'id', description: '用户ID' })
  @Delete('system/user/delete/:id')
  @RequirePermission('system:user:delete')
  async delete(@Param('id') id: number) {
    await this.userService.delete(id);
    return null;
  }

  @ApiBearerAuth()
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取用户详情' })
  @ApiParam({ name: 'id', description: '用户ID' })
  @Get('system/user/get/:id')
  @RequirePermission('system:user:query')
  async getById(@Param('id') id: number) {
    return this.userService.getById(id);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '分页查询用户' })
  @Get('system/user/page')
  @RequirePermission('system:user:list')
  async getPage(@Query() query: QueryUserDTO) {
    return this.userService.getPage(query);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '获取当前用户信息' })
  @Get('user/info')
  @RequirePermission('')
  async getUserInfo(@CurrentUser('id') userId: number) {
    return this.userService.getUserInfo(userId);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '更新用户' })
  @Put('system/user/update')
  @RequirePermission('system:user:update')
  async update(@Body() dto: UpdateUserDTO) {
    await this.userService.update(dto);
    return null;
  }
}
