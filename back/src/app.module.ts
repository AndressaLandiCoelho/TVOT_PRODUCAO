// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Configura o modulo NestJS de app module e registra suas dependencias.
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { IdentityModule } from './modules/identity/identity.module';
import { MediaModule } from './modules/media/media.module';
import { PlayerModule } from './modules/player/player.module';
import { PublicationsModule } from './modules/publications/publications.module';
import { ProgramsModule } from './modules/programs/programs.module';
import { ReportsModule } from './modules/reports/reports.module';
import { SchedulingModule } from './modules/scheduling/scheduling.module';
import { validateEnv } from './shared/infrastructure/env.validation';
import { SharedModule } from './shared/infrastructure/shared.module';
import { AuthModule } from './shared/presentation/auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    SharedModule,
    AuthModule,
    IdentityModule,
    MediaModule,
    PublicationsModule,
    ProgramsModule,
    ReportsModule,
    SchedulingModule,
    PlayerModule,
  ],
})
export class AppModule {}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
