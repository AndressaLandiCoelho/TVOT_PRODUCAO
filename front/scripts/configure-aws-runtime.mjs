import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const apiUrlValue = process.env.API_URL?.trim();
if (!apiUrlValue) {
  throw new Error('Defina API_URL com a URL HTTPS pública da API.');
}

const apiUrl = new URL(apiUrlValue);
if (apiUrl.protocol !== 'https:' || apiUrl.username || apiUrl.password) {
  throw new Error('API_URL deve ser uma URL HTTPS sem credenciais.');
}

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const outputPath = resolve(scriptDirectory, '../dist/tvot/browser/assets/runtime-config.js');
const runtimeConfig = `window.__TVOT_CONFIG__ = ${JSON.stringify({ apiUrl: apiUrl.toString().replace(/\/$/, '') })};\n`;

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, runtimeConfig, 'utf8');
