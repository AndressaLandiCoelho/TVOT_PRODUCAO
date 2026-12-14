// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Reúne operações de apresentação de publication-type-name usadas pelas páginas e componentes do frontend.
// 𓆟 Converte o tipo técnico da publicação no nome exibido ao usuário. 𓆟
export function publicationTypeName(type: string): string {
  switch (type) {
    case 'IMAGE':
      return 'Imagem';
    case 'VIDEO':
      return 'Vídeo';
    case 'MESSAGE':
      return 'Mensagem';
    default:
      return 'Link';
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
