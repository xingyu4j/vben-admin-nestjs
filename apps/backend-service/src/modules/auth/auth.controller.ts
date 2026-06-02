import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  Res,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Public, CurrentUser } from '@vben/server';
import { AuthService } from './auth.service.js';
import { LoginDTO } from './dto/login.dto.js';
import { LoginVO } from './dto/login.vo.js';
import type { Request, Response } from 'express';

@ApiTags('认证')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '用户登录' })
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

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '用户登出' })
  async logout(@Res({ passthrough: true }) res: Response): Promise<null> {
    res.clearCookie('refreshToken');
    return null;
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '刷新令牌' })
  async refresh(@Req() req: Request): Promise<string> {
    const refreshToken = req.cookies?.refreshToken;
    return this.authService.refresh(refreshToken);
  }

  @Get('codes')
  @ApiOperation({ summary: '获取权限码' })
  @ApiBearerAuth()
  async getCodes(@CurrentUser('id') userId: number): Promise<string[]> {
    return this.authService.getPermissionCodes(userId);
  }
}
