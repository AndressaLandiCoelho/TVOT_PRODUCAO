// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a player media access policy.
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { NotFoundError, UnauthorizedError } from '../../../shared/domain/errors';
import { AuthorizePlayerMediaUseCase } from './authorize-player-media.use-case';

export interface LegacyMediaAccess {
  token: string;
  mediaId: number;
}

export interface SignedMediaAccess {
  access: string;
  mediaId: number;
}

@Injectable()
export class PlayerMediaAccessPolicy {
  // Inicializa a classe PlayerMediaAccessPolicy e suas dependencias.
  constructor(
    private readonly jwt: JwtService,
    private readonly authorizeMedia: AuthorizePlayerMediaUseCase,
  ) {}

  // Implementa a operacao authorize Legacy da classe PlayerMediaAccessPolicy.
  async authorizeLegacy(input: LegacyMediaAccess): Promise<void> {
    await this.authorizeMedia.execute({ token: input.token, mediaId: input.mediaId });
  }

  // Implementa a operacao authorize Signed da classe PlayerMediaAccessPolicy.
  async authorizeSigned(input: SignedMediaAccess): Promise<void> {
    let payload: { aud?: string; programId: number; mediaId: number };
    try {
      payload = await this.jwt.verifyAsync(input.access);
    } catch {
      throw new UnauthorizedError('Acesso de mídia expirado ou inválido.');
    }
    if (payload.aud !== 'player-media' || payload.mediaId !== input.mediaId) {
      throw new NotFoundError('Mídia não encontrada.');
    }
    await this.authorizeMedia.execute({ programId: payload.programId, mediaId: input.mediaId });
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
