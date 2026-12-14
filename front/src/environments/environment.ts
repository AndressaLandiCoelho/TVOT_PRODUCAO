// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define a configuração de ambiente, incluindo o endereço base da API.
declare global {
  interface Window {
    __TVOT_CONFIG__?: {
      apiUrl?: string;
    };
  }
}

const apiUrl = typeof window !== 'undefined'
  ? window.__TVOT_CONFIG__?.apiUrl
  : undefined;

export const environment = {
  apiUrl: (apiUrl ?? 'http://localhost:3010').replace(/\/$/, ''),
};
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
