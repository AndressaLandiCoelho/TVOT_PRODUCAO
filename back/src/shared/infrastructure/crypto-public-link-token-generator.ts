// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a crypto public link token generator.
import { Injectable } from '@nestjs/common';
import { createHash, randomBytes } from 'crypto';
import { PublicLinkTokenGenerator } from '../domain/public-link-token-generator';

const PUBLIC_LINK_TOKEN_BYTES = 32;

@Injectable()
export class CryptoPublicLinkTokenGenerator extends PublicLinkTokenGenerator {
  // Cria ou converte generate para o formato esperado.
  generate(): string {
    return randomBytes(PUBLIC_LINK_TOKEN_BYTES).toString('base64url');
  }

  // Verifica a condicao de hash e aplica as validacoes necessarias.
  hash(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
