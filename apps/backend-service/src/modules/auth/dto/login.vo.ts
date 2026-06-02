import { ApiProperty } from '@nestjs/swagger';

export class LoginVO {
  @ApiProperty({ description: '访问令牌' })
  accessToken!: string;
}
