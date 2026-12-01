// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Define a configuração de ambiente, incluindo o endereço base da API. 𓆟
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
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
