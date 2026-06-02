import type { Request, Response } from 'express';

import { CurrentUser, Public } from '@vben/server';

import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { AuthService } from './auth.service.js';
import { LoginDTO } from './dto/login.dto.js';
import { LoginVO } from './dto/login.vo.js';

@ApiTags('认证')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiBearerAuth()
  @ApiOperation({ summary: '获取权限码' })
  @Get('codes')
  async getCodes(@CurrentUser('id') userId: number): Promise<string[]> {
    return this.authService.getPermissionCodes(userId);
  }

  @ApiOperation({ summary: '用户登录' })
  @HttpCode(HttpStatus.OK)
  @Post('login')
  @Public()
  async login(
    @Body() dto: LoginDTO,
    @Res({ passthrough: true }) res: Response,
  ): Promise<LoginVO> {
    const result = await this.authService.login(dto.username, dto.password);

    // Set refresh token as HttpOnly cookie
    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return { accessToken: result.accessToken };
  }

  @ApiOperation({ summary: '用户登出' })
  @HttpCode(HttpStatus.OK)
  @Post('logout')
  @Public()
  async logout(@Res({ passthrough: true }) res: Response): Promise<null> {
    res.clearCookie('refreshToken');
    return null;
  }

  @ApiOperation({ summary: '刷新令牌' })
  @HttpCode(HttpStatus.OK)
  @Post('refresh')
  @Public()
  async refresh(@Req() req: Request): Promise<string> {
    const refreshToken = req.cookies?.refreshToken;
    return this.authService.refresh(refreshToken);
  }
}
