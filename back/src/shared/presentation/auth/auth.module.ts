// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Configura o modulo NestJS de auth module e registra suas dependencias.
import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { SECONDS_PER_HOUR } from '../../domain/time-units';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';

const DEFAULT_JWT_EXPIRATION_SECONDS = SECONDS_PER_HOUR;

/** ☆ ★ ✮
 * Guardas GLOBAIS: toda rota exige JWT, exceto as marcadas com @Public().
 * "Seguro por padrão": esquecer um decorator nunca deixa uma rota aberta.
 * A ordem importa: primeiro autentica (JwtAuthGuard), depois autoriza (RolesGuard).
 ☆ ★ ✮ */
@Global()
@Module({
  imports: [
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: Number(config.get('JWT_EXPIRES_IN_SECONDS') ?? DEFAULT_JWT_EXPIRATION_SECONDS) },
      }),
    }),
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AuthModule {}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
