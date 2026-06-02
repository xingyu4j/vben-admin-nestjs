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

import { SystemConfig } from './config.entity.js';
import { SystemConfigService } from './config.service.js';
import {
  CreateConfigDTO,
  QueryConfigDTO,
  UpdateConfigDTO,
} from './dto/config.dto.js';

@ApiTags('参数配置')
@Controller('system/config')
export class SystemConfigController {
  constructor(private readonly configService: SystemConfigService) {}

  @ApiBearerAuth()
  @ApiOperation({ summary: '创建参数配置' })
  @Post('create')
  @RequirePermission('system:config:create')
  async create(@Body() dto: CreateConfigDTO) {
    await this.configService.create(dto);
    return null;
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '删除参数配置' })
  @ApiParam({ name: 'id', description: '参数ID' })
  @Delete('delete/:id')
  @RequirePermission('system:config:delete')
  async delete(@Param('id') id: number) {
    await this.configService.delete(id);
    return null;
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '按key查询参数' })
  @ApiParam({ name: 'key', description: '参数键名' })
  @Get('key/:key')
  @RequirePermission('')
  async getByKey(@Param('key') key: string): Promise<null | SystemConfig> {
    return this.configService.getByKey(key);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '分页查询参数配置' })
  @Get('page')
  @RequirePermission('system:config:list')
  async getPage(@Query() query: QueryConfigDTO) {
    return this.configService.getPage(query);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '更新参数配置' })
  @Put('update')
  @RequirePermission('system:config:update')
  async update(@Body() dto: UpdateConfigDTO) {
    await this.configService.update(dto);
    return null;
  }
}
