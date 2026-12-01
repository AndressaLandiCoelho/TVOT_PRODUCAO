// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a publication type.
export const PublicationType = { IMAGE: 'IMAGE', VIDEO: 'VIDEO', LINK: 'LINK', MESSAGE: 'MESSAGE' } as const;
export type PublicationType = (typeof PublicationType)[keyof typeof PublicationType];

// ☆ ★ ✮ DRAFT = rascunho (não pode ser programada). READY = pronta para programar. ☆ ★ ✮
export const PublicationStatus = { DRAFT: 'DRAFT', READY: 'READY' } as const;
export type PublicationStatus = (typeof PublicationStatus)[keyof typeof PublicationStatus];
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
