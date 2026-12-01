// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a publication usage checker.
/** ☆ ★ ✮
 * Pergunta que o domínio de publicações precisa responder sem conhecer o módulo de programação:
 * "esta publicação está programada para hoje ou para o futuro?"
 * (inversão de dependência: a implementação fica na infraestrutura.)
 ☆ ★ ✮ */
export abstract class PublicationUsageChecker {
  // Verifica a condicao de is Scheduled From e aplica as validacoes necessarias.
  abstract isScheduledFrom(publicationId: number, date: string): Promise<boolean>;
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
