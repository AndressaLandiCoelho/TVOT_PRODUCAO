// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Reúne operações de apresentação de error-message usadas pelas páginas e componentes do frontend. 𓆟
import { HttpErrorResponse } from '@angular/common/http';

// 𓆟 Converte um erro recebido em uma mensagem apropriada para a interface. 𓆟
export function errorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const message = error.error?.message;
    if (Array.isArray(message)) return message.join(' ');
    if (typeof message === 'string') return message;
    if (error.status === 0) return 'Não foi possível falar com o servidor.';
    if (error.status === 401) return 'E-mail ou senha incorretos.';
    if (error.status === 403) return 'Você não tem permissão para isso.';
    if (error.status === 404) return 'Item não encontrado.';
  }
  if (error instanceof Error) return error.message;
  return 'Algo deu errado. Tente de novo.';
}
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
