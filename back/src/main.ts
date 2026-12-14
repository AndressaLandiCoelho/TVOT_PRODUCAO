// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Configura e inicia a aplicacao NestJS.
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './shared/presentation/all-exceptions.filter';
import { createValidationException } from './shared/presentation/validation-exception.factory';

// Implementa a operacao bootstrap.
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ☆ ★ ✮ whitelist: descarta campos desconhecidos; forbidNonWhitelisted: rejeita-os (400); ☆ ★ ✮
  // ☆ ★ ✮ transform: converte o JSON no DTO tipado. ☆ ★ ✮
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: createValidationException,
  }));
  app.useGlobalFilters(new AllExceptionsFilter());

  const config = app.get(ConfigService);
  const defaultOrigins = config.get<string>('NODE_ENV') === 'production' ? '' : 'http://localhost:4010';
  const origins = config.get<string>('CORS_ORIGIN', defaultOrigins).split(',').map((origin) => origin.trim()).filter(Boolean);
  app.enableCors({
    origin: origins.length > 0 ? origins : false,
    exposedHeaders: ['ETag', 'Content-Range', 'x-request-id', 'X-Player-Poll-Seconds'],
  });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('TVOT API')
    .setDescription('API de publicações e programação para TVs')
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'JWT-auth',
    )
    .build();
  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, swaggerDocument, {
    jsonDocumentUrl: 'api/openapi.json',
    swaggerOptions: { persistAuthorization: true },
  });

  app.enableShutdownHooks();
  await app.listen(config.get<number>('PORT', 3010));
}
bootstrap();
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
