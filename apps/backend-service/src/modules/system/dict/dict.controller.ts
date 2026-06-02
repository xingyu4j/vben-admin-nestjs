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

import { SystemDictData } from './dict-data.entity.js';
import { SystemDictService } from './dict.service.js';
import {
  CreateDictDataDTO,
  CreateDictTypeDTO,
  QueryDictTypeDTO,
  UpdateDictDataDTO,
  UpdateDictTypeDTO,
} from './dto/dict.dto.js';

@ApiTags('字典管理')
@Controller()
export class SystemDictController {
  constructor(private readonly dictService: SystemDictService) {}

  // ==================== 字典类型 ====================

  @ApiBearerAuth()
  @ApiOperation({ summary: '创建字典数据' })
  @Post('system/dict-data/create')
  @RequirePermission('system:dict:create')
  async createDictData(@Body() dto: CreateDictDataDTO) {
    await this.dictService.createDictData(dto);
    return null;
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '创建字典类型' })
  @Post('system/dict-type/create')
  @RequirePermission('system:dict:create')
  async createDictType(@Body() dto: CreateDictTypeDTO) {
    await this.dictService.createDictType(dto);
    return null;
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '删除字典数据' })
  @ApiParam({ name: 'id', description: '字典数据ID' })
  @Delete('system/dict-data/delete/:id')
  @RequirePermission('system:dict:delete')
  async deleteDictData(@Param('id') id: number) {
    await this.dictService.deleteDictData(id);
    return null;
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '删除字典类型' })
  @ApiParam({ name: 'id', description: '字典类型ID' })
  @Delete('system/dict-type/delete/:id')
  @RequirePermission('system:dict:delete')
  async deleteDictType(@Param('id') id: number) {
    await this.dictService.deleteDictType(id);
    return null;
  }

  // ==================== 字典数据 ====================

  @ApiBearerAuth()
  @ApiOperation({ summary: '获取字典数据列表' })
  @Get('system/dict-data/list')
  @RequirePermission('')
  async getDictDataList(
    @Query('dictType') dictType: string,
  ): Promise<SystemDictData[]> {
    return this.dictService.getDictDataList(dictType);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '分页查询字典类型' })
  @Get('system/dict-type/page')
  @RequirePermission('system:dict:list')
  async getDictTypePage(@Query() query: QueryDictTypeDTO) {
    return this.dictService.getDictTypePage(query);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '更新字典数据' })
  @Put('system/dict-data/update')
  @RequirePermission('system:dict:update')
  async updateDictData(@Body() dto: UpdateDictDataDTO) {
    await this.dictService.updateDictData(dto);
    return null;
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '更新字典类型' })
  @Put('system/dict-type/update')
  @RequirePermission('system:dict:update')
  async updateDictType(@Body() dto: UpdateDictTypeDTO) {
    await this.dictService.updateDictType(dto);
    return null;
  }
}
