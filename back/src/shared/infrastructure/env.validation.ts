// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a env validation.
// ☆ ★ ✮ Falha rápido na inicialização se faltar configuração crítica. ☆ ★ ✮
export function validateEnv(config: Record<string, unknown>) {
  const databaseUrl = config.DATABASE_URL;
  const secret = config.JWT_SECRET;
  if (typeof databaseUrl !== 'string' || !databaseUrl.startsWith('mysql://')) {
    throw new Error('DATABASE_URL ausente ou inválida (esperado mysql://...).');
  }
  if (typeof secret !== 'string' || secret.length < 32) {
    throw new Error('JWT_SECRET deve ter pelo menos 32 caracteres.');
  }
  const mediaStorageDriver = config.MEDIA_STORAGE_DRIVER ?? 'local';
  if (mediaStorageDriver !== 'local' && mediaStorageDriver !== 's3') {
    throw new Error('MEDIA_STORAGE_DRIVER deve ser "local" ou "s3".');
  }
  if (config.MEDIA_ROOT !== undefined && (typeof config.MEDIA_ROOT !== 'string' || config.MEDIA_ROOT.trim() === '')) {
    throw new Error('MEDIA_ROOT não pode estar vazio.');
  }
  if (mediaStorageDriver === 's3') {
    if (typeof config.AWS_REGION !== 'string' || config.AWS_REGION.trim() === '') {
      throw new Error('AWS_REGION é obrigatória quando MEDIA_STORAGE_DRIVER=s3.');
    }
    if (typeof config.S3_MEDIA_BUCKET !== 'string' || config.S3_MEDIA_BUCKET.trim() === '') {
      throw new Error('S3_MEDIA_BUCKET é obrigatória quando MEDIA_STORAGE_DRIVER=s3.');
    }
    if (config.S3_MEDIA_PREFIX !== undefined
        && (typeof config.S3_MEDIA_PREFIX !== 'string' || config.S3_MEDIA_PREFIX.trim() === '')) {
      throw new Error('S3_MEDIA_PREFIX não pode estar vazio quando MEDIA_STORAGE_DRIVER=s3.');
    }
  }
  if (config.PORT !== undefined) {
    const port = Number(config.PORT);
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT deve ser uma porta válida entre 1 e 65535.');
  }
  if (config.CORS_ORIGIN !== undefined && typeof config.CORS_ORIGIN !== 'string') {
    throw new Error('CORS_ORIGIN deve ser uma lista separada por vírgula.');
  }
  if (config.PUBLIC_API_BASE_URL !== undefined) {
    if (typeof config.PUBLIC_API_BASE_URL !== 'string' || !/^https?:\/\//.test(config.PUBLIC_API_BASE_URL)) {
      throw new Error('PUBLIC_API_BASE_URL deve ser uma URL http ou https.');
    }
  }
  if (config.OTHUB_API_URL !== undefined) {
    if (typeof config.OTHUB_API_URL !== 'string' || config.OTHUB_API_URL.trim() === '') {
      throw new Error('OTHUB_API_URL deve ser a URL base da API do OTHub.');
    }
    let othubApiUrl: URL;
    try {
      othubApiUrl = new URL(config.OTHUB_API_URL);
    } catch {
      throw new Error('OTHUB_API_URL deve ser uma URL válida.');
    }
    if (!['http:', 'https:'].includes(othubApiUrl.protocol)
        || othubApiUrl.username || othubApiUrl.password
        || othubApiUrl.search || othubApiUrl.hash) {
      throw new Error('OTHUB_API_URL deve ser uma URL http ou https sem credenciais, query ou fragmento.');
    }
    if (config.NODE_ENV === 'production' && othubApiUrl.protocol !== 'https:') {
      throw new Error('OTHUB_API_URL deve usar HTTPS em produção.');
    }
  }
  if (config.OTHUB_APPLICATION_NAME !== undefined
      && (typeof config.OTHUB_APPLICATION_NAME !== 'string' || config.OTHUB_APPLICATION_NAME.trim() === '')) {
    throw new Error('OTHUB_APPLICATION_NAME deve ser o nome cadastrado para a aplicação TVOT no OTHub.');
  }
  if (config.NODE_ENV === 'production'
      && (!config.OTHUB_API_URL || !config.OTHUB_APPLICATION_NAME)) {
    throw new Error('OTHUB_API_URL e OTHUB_APPLICATION_NAME são obrigatórias em produção.');
  }
  if (config.JWT_EXPIRES_IN_SECONDS !== undefined) {
    const ttl = Number(config.JWT_EXPIRES_IN_SECONDS);
    if (!Number.isInteger(ttl) || ttl < 60) throw new Error('JWT_EXPIRES_IN_SECONDS deve ser pelo menos 60.');
  }
  return config;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
