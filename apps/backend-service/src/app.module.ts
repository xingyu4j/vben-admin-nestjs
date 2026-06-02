import { ServerModule } from '@vben/server';

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AuthModule } from './modules/auth/auth.module.js';
import { SystemDeptModule } from './modules/system/dept/dept.module.js';
import { SystemMenuModule } from './modules/system/menu/menu.module.js';
import { SystemRoleModule } from './modules/system/role/role.module.js';
import { SystemUserModule } from './modules/system/user/user.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    ServerModule,
    AuthModule,
    SystemUserModule,
    SystemMenuModule,
    SystemRoleModule,
    SystemDeptModule,
  ],
})
export class AppModule {}
