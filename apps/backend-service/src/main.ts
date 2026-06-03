/* eslint-disable perfectionist/sort-imports */
import 'reflect-metadata';

import {
  GlobalExceptionFilter,
  JwtAuthGuard,
  MikroORM,
  PermissionGuard,
  setupSwagger,
  TransformInterceptor,
} from '@vben/server';

import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';
import cookieParser from 'cookie-parser';

import {
  ApiAccessLogInterceptor,
  OperateLogInterceptor,
} from './common/interceptors/index.js';
import { DataScopeGuard } from './common/guards/data-scope.guard.js';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const reflector = app.get(Reflector);
  const orm = app.get(MikroORM);
  const logger = new Logger('Bootstrap');

  app.setGlobalPrefix('api');
  app.enableCors({ origin: true, credentials: true });
  app.use(cookieParser());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.useGlobalGuards(new JwtAuthGuard(reflector));
  app.useGlobalGuards(new PermissionGuard(reflector));
  app.useGlobalGuards(new DataScopeGuard(reflector, orm as any));
  app.useGlobalInterceptors(new TransformInterceptor());
  app.useGlobalInterceptors(new OperateLogInterceptor(reflector, orm as any));
  app.useGlobalInterceptors(new ApiAccessLogInterceptor(reflector, orm as any));
  app.useGlobalFilters(new GlobalExceptionFilter());
  setupSwagger(app);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  logger.log(`Server running on http://localhost:${port}`);
  logger.log(`Swagger docs: http://localhost:${port}/api/doc`);
}
bootstrap();
