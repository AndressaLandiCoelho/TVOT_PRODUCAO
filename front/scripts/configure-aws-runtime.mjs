// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Configura a URL da API usada pelo frontend em tempo de execucao.

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const apiUrlValue = process.env.API_URL?.trim();
if (!apiUrlValue) {
  throw new Error('Defina API_URL com a URL HTTPS pública da API.');
}

const apiUrl = new URL(apiUrlValue);
const isLocalHttp = apiUrl.protocol === 'http:'
  && ['localhost', '127.0.0.1', '[::1]'].includes(apiUrl.hostname);
if ((!isLocalHttp && apiUrl.protocol !== 'https:') || apiUrl.username || apiUrl.password) {
  throw new Error('API_URL deve ser HTTPS ou HTTP para localhost, sem credenciais.');
}

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const outputPath = resolve(scriptDirectory, '../dist/tvot/browser/assets/runtime-config.js');
const runtimeConfig = `window.__TVOT_CONFIG__ = ${JSON.stringify({ apiUrl: apiUrl.toString().replace(/\/$/, '') })};\n`;

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, runtimeConfig, 'utf8');

// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
