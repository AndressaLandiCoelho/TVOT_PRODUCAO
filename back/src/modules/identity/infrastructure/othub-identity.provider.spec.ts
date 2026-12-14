// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testa a integracao do provedor de identidade OTHub.

import { ConfigService } from '@nestjs/config';
import { ServiceUnavailableException } from '@nestjs/common';
import { UnauthorizedError } from '../../../shared/domain/errors';
import { OthubIdentityProvider } from './othub-identity.provider';

describe('OthubIdentityProvider', () => {
  const provider = new OthubIdentityProvider(new ConfigService({
    OTHUB_API_URL: 'https://hub.example.com/api',
    OTHUB_APPLICATION_NAME: 'TVOT',
  }));

  afterEach(() => jest.restoreAllMocks());

  it('validates the bearer token against the configured OTHub API', async () => {
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({
        user: { email: 'person@example.com', name: 'Test Person', active: true },
        userAccess: [{ application: { name: 'TVOT', isActive: true } }],
      }), { status: 200 }),
    );

    await expect(provider.authenticate('hub-access-token')).resolves.toEqual({
      email: 'person@example.com',
      name: 'Test Person',
    });
    expect(fetchMock).toHaveBeenCalledWith(
      new URL('https://hub.example.com/api/auth/me'),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer hub-access-token' }),
        redirect: 'error',
      }),
    );
  });

  it('rejects invalid OTHub sessions', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 401 }));

    await expect(provider.authenticate('expired-token')).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it('rejects identities without active access to the configured application', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({
        user: { email: 'person@example.com', active: true },
        userAccess: [{ application: { name: 'OTHER_APP', isActive: true } }],
      }), { status: 200 }),
    );

    await expect(provider.authenticate('hub-access-token')).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it('returns an explicit availability error when OTHub is unavailable', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 503 }));

    await expect(provider.authenticate('hub-access-token')).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});

// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
