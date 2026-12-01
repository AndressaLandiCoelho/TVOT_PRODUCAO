// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define os modelos de apresentacao de publication view.
import { Publication } from '../domain/publication.entity';
import { PublicationStatus, PublicationType } from '../domain/publication-type';

export interface PublicationView {
  id: number;
  title: string;
  content: string | null;
  type: PublicationType;
  status: PublicationStatus;
  linkUrl: string | null;
  displaySeconds: number | null;
  originalDurationSeconds: number | null;
  defaultSeconds: number | null;
  mediaFileId: number | null;
  /** ☆ ★ ✮ Rota autenticada para pré-visualizar a mídia (editores). ☆ ★ ✮ */
  mediaPreviewUrl: string | null;
}

export interface PublicationCatalogView extends PublicationView {
  createdByName: string;
  programNames: string[];
  createdAt: string;
}

// Implementa a operacao resolve Media Url.
function resolveMediaUrl(path: string): string {
  const base = process.env.PUBLIC_API_BASE_URL?.replace(/\/$/, '');
  return base ? `${base}${path}` : path;
}

// Cria ou converte to Publication View para o formato esperado.
export function toPublicationView(p: Publication): PublicationView {
  return {
    id: p.id as number,
    title: p.title,
    content: p.content,
    type: p.type,
    status: p.status,
    linkUrl: p.linkUrl,
    displaySeconds: p.displaySeconds,
    originalDurationSeconds: p.originalDurationSeconds,
    defaultSeconds: p.defaultSeconds(),
    mediaFileId: p.mediaFileId,
    mediaPreviewUrl: p.mediaFileId === null ? null : resolveMediaUrl(`/media/${p.mediaFileId}`),
  };
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
