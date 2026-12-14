// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Integra o TVOT ao provedor de identidade OTHub.

import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedError } from '../../../shared/domain/errors';
import { ExternalIdentity, ExternalIdentityProvider } from '../domain/external-identity.provider';

interface OthubUserResponse {
  user?: {
    email?: unknown;
    name?: unknown;
    active?: unknown;
  };
  userAccess?: {
    application?: {
      name?: unknown;
      isActive?: unknown;
    };
  }[];
}

const IDENTITY_REQUEST_TIMEOUT_MS = 5_000;

/** Validates OTHub access tokens through its authenticated user endpoint. */
@Injectable()
export class OthubIdentityProvider extends ExternalIdentityProvider {
  constructor(private readonly config: ConfigService) {
    super();
  }

  async authenticate(accessToken: string): Promise<ExternalIdentity> {
    const baseUrl = this.config.get<string>('OTHUB_API_URL')?.trim();
    const applicationName = this.config.get<string>('OTHUB_APPLICATION_NAME')?.trim();
    if (!baseUrl || !applicationName) {
      throw new ServiceUnavailableException('A integração de autenticação com o OTHub não está configurada.');
    }

    let response: Response;
    try {
      const endpoint = new URL('auth/me', `${baseUrl.replace(/\/+$/, '')}/`);
      response = await fetch(endpoint, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        redirect: 'error',
        signal: AbortSignal.timeout(IDENTITY_REQUEST_TIMEOUT_MS),
      });
    } catch {
      throw new ServiceUnavailableException('Não foi possível validar a sessão no OTHub.');
    }

    if (response.status === 401 || response.status === 403) {
      throw new UnauthorizedError('A sessão do OTHub é inválida ou expirou.');
    }
    if (!response.ok) {
      throw new ServiceUnavailableException('O OTHub não conseguiu validar a sessão.');
    }

    let body: OthubUserResponse;
    try {
      body = await response.json() as OthubUserResponse;
    } catch {
      throw new ServiceUnavailableException('O OTHub retornou uma resposta de identidade inválida.');
    }

    const user = body.user;
    if (typeof user?.email !== 'string' || !user.email.trim()
        || typeof user.active !== 'boolean' || !Array.isArray(body.userAccess)) {
      throw new ServiceUnavailableException('O OTHub retornou dados de identidade incompletos.');
    }

    const hasApplicationAccess = body.userAccess.some((access) =>
      access.application?.name === applicationName && access.application.isActive === true,
    );
    if (!user.active || !hasApplicationAccess) {
      throw new UnauthorizedError('Não foi possível autenticar no TVOT.');
    }

    return {
      email: user.email,
      name: typeof user.name === 'string' ? user.name : undefined,
    };
  }
}

// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
