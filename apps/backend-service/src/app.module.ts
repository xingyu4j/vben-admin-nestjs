import { ServerModule } from '@vben/server';

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AuthModule } from './modules/auth/auth.module';
import { InfraFileModule } from './modules/infra/file/file.module';
import { SystemConfigModule } from './modules/system/config/config.module';
import { SystemDeptModule } from './modules/system/dept/dept.module';
import { SystemDictModule } from './modules/system/dict/dict.module';
import { SystemLogModule } from './modules/system/log/log.module';
import { SystemMenuModule } from './modules/system/menu/menu.module';
import { SystemNoticeModule } from './modules/system/notice/notice.module';
import { SystemRoleModule } from './modules/system/role/role.module';
import { SystemUserModule } from './modules/system/user/user.module';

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
    SystemDictModule,
    SystemConfigModule,
    SystemNoticeModule,
    SystemLogModule,
    InfraFileModule,
  ],
})
export class AppModule {}
