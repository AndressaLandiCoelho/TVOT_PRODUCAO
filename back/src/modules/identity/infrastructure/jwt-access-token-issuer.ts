// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a jwt access token issuer.
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role } from '../../../shared/domain/role';
import { AccessTokenIssuer } from '../domain/access-token-issuer';

@Injectable()
export class JwtAccessTokenIssuer extends AccessTokenIssuer {
  // Inicializa a classe JwtAccessTokenIssuer e suas dependencias.
  constructor(private readonly jwt: JwtService) {
    super();
  }
  // Verifica a condicao de issue e aplica as validacoes necessarias.
  issue(payload: { userId: number; roles: Role[] }): Promise<string> {
    return this.jwt.signAsync({ sub: payload.userId, roles: payload.roles });
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
