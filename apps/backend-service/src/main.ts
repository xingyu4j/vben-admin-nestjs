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

import { DataScopeGuard } from './common/guards/data-scope.guard';
import { ThrottleGuard } from './common/guards/throttle.guard';
import {
  ApiAccessLogInterceptor,
  OperateLogInterceptor,
} from './common/interceptors';
import { xssMiddleware } from './common/middleware/xss.middleware';
import { AppModule } from './app.module';
import { IdempotentInterceptor } from './common/interceptors/idempotent.interceptor';
import { LockInterceptor } from './common/interceptors/lock.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const reflector = app.get(Reflector);
  const orm = app.get(MikroORM);
  const logger = new Logger('Bootstrap');

  app.setGlobalPrefix('api');
  app.enableCors({ origin: true, credentials: true });
  app.use(cookieParser());

  // XSS protection middleware
  app.use(xssMiddleware);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Guards (order matters: Throttle → JWT → Permission → DataScope)
  app.useGlobalGuards(new ThrottleGuard(reflector, app.get('REDIS_CLIENT')));
  app.useGlobalGuards(new JwtAuthGuard(reflector));
  app.useGlobalGuards(new PermissionGuard(reflector));
  app.useGlobalGuards(new DataScopeGuard(reflector, orm as any));

  // Interceptors (order matters: protection → logging → transform)
  app.useGlobalInterceptors(
    new IdempotentInterceptor(reflector, app.get('REDIS_CLIENT')),
  );
  app.useGlobalInterceptors(
    new LockInterceptor(reflector, app.get('REDIS_CLIENT')),
  );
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
