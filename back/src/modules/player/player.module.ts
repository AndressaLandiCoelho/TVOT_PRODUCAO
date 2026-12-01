// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Configura o modulo NestJS de player module e registra suas dependencias.
import { Module } from '@nestjs/common';
import { MediaModule } from '../media/media.module';
import { ProgramsModule } from '../programs/programs.module';
import { SchedulingModule } from '../scheduling/scheduling.module';
import { AuthorizePlayerMediaUseCase } from './application/authorize-player-media.use-case';
import { GetPlaylistUseCase } from './application/get-playlist.use-case';
import { PlayerAccess } from './application/player-access';
import { PlayerController } from './presentation/player.controller';
import { PlayerMediaAccessPolicy } from './application/player-media-access-policy';

/** ☆ ★ ✮ Módulo de leitura: junta dados de vários contextos para montar o que a TV precisa. ☆ ★ ✮ */
@Module({
  imports: [ProgramsModule, SchedulingModule, MediaModule],
  controllers: [PlayerController],
  providers: [PlayerAccess, GetPlaylistUseCase, AuthorizePlayerMediaUseCase, PlayerMediaAccessPolicy],
})
export class PlayerModule {}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
