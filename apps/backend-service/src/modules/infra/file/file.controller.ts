import { RequirePermission } from '@vben/server';

import {
  Controller,
  Get,
  Param,
  Post,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Response } from 'express';

import { InfraFileService } from './file.service.js';

@ApiTags('文件管理')
@Controller('infra/file')
export class InfraFileController {
  constructor(private readonly fileService: InfraFileService) {}

  @ApiBearerAuth()
  @ApiOperation({ summary: '下载文件' })
  @ApiParam({ name: 'id', description: '文件ID' })
  @Get(':id')
  async download(@Param('id') id: number, @Res() res: Response) {
    const { file, buffer } = await this.fileService.download(id);
    res.set({
      'Content-Disposition': `attachment; filename="${encodeURIComponent(file.name)}"`,
      'Content-Type': file.mimeType || 'application/octet-stream',
    });
    res.send(buffer);
  }

  @ApiBearerAuth()
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: '上传文件' })
  @Post('upload')
  @RequirePermission('infra:file:upload')
  @UseInterceptors(FileInterceptor('file'))
  async upload(@UploadedFile() file: any) {
    const result = await this.fileService.upload(file);
    return result;
  }
}
