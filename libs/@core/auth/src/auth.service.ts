import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  async comparePassword(plain: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plain, hashed);
  }

  async hashPassword(plain: string): Promise<string> {
    return bcrypt.hash(plain, 10);
  }

  signAccessToken(payload: { sub: number; tenantId?: number }): string {
    return this.jwtService.sign(payload);
  }

  signRefreshToken(payload: { sub: number }): string {
    return this.jwtService.sign(payload, { expiresIn: '7d' });
  }

  async verifyToken(token: string): Promise<any> {
    return this.jwtService.verify(token);
  }
}
