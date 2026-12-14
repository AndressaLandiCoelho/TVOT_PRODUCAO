// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testa a validacao das variaveis de ambiente da aplicacao.

import { validateEnv } from './env.validation';

const requiredConfig = {
  DATABASE_URL: 'mysql://user:password@localhost:3306/tvot',
  JWT_SECRET: 'a'.repeat(32),
};

describe('validateEnv media storage settings', () => {
  it('accepts existing configuration without S3 variables', () => {
    expect(validateEnv(requiredConfig).MEDIA_STORAGE_DRIVER).toBeUndefined();
  });

  it('requires an S3 region and bucket when the S3 driver is selected', () => {
    expect(() => validateEnv({ ...requiredConfig, MEDIA_STORAGE_DRIVER: 's3' }))
      .toThrow('AWS_REGION é obrigatória quando MEDIA_STORAGE_DRIVER=s3.');
    expect(() => validateEnv({
      ...requiredConfig,
      MEDIA_STORAGE_DRIVER: 's3',
      AWS_REGION: 'us-east-2',
    })).toThrow('S3_MEDIA_BUCKET é obrigatória quando MEDIA_STORAGE_DRIVER=s3.');
  });

  it('accepts a complete S3 configuration', () => {
    const config = {
      ...requiredConfig,
      MEDIA_STORAGE_DRIVER: 's3',
      AWS_REGION: 'us-east-2',
      S3_MEDIA_BUCKET: 'tvot',
      S3_MEDIA_PREFIX: 'media',
    };

    expect(validateEnv(config)).toBe(config);
  });

  it('rejects unknown storage drivers', () => {
    expect(() => validateEnv({ ...requiredConfig, MEDIA_STORAGE_DRIVER: 'unknown' }))
      .toThrow('MEDIA_STORAGE_DRIVER deve ser "local" ou "s3".');
  });

  it('accepts a secure OTHub API URL and rejects insecure production URLs', () => {
    expect(validateEnv({
      ...requiredConfig,
      NODE_ENV: 'production',
      OTHUB_API_URL: 'https://hub.example.com/api',
      OTHUB_APPLICATION_NAME: 'TVOT',
    }).OTHUB_API_URL).toBe('https://hub.example.com/api');

    expect(() => validateEnv({
      ...requiredConfig,
      NODE_ENV: 'production',
      OTHUB_API_URL: 'http://hub.example.com',
      OTHUB_APPLICATION_NAME: 'TVOT',
    })).toThrow('OTHUB_API_URL deve usar HTTPS em produção.');
    expect(() => validateEnv({
      ...requiredConfig,
      NODE_ENV: 'production',
      OTHUB_API_URL: 'https://hub.example.com',
    })).toThrow('OTHUB_API_URL e OTHUB_APPLICATION_NAME são obrigatórias em produção.');
  });
});

// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
