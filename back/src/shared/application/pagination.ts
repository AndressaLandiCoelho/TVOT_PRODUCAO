// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa os tipos e comportamentos relacionados a pagination.
import { ValidationError } from '../domain/errors';
import { PaginatedItems, Pagination } from '../domain/pagination';

export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
export const MAX_PAGE_NUMBER = 1_000_000;
export const MAX_PAGINATION_OFFSET = 100_000;

export interface PaginationInput {
  page?: number;
  pageSize?: number;
  afterId?: number;
}

export type { PaginatedItems, Pagination } from '../domain/pagination';

export interface PaginatedView<T> extends PaginatedItems<T>, Pagination {
  totalPages: number;
  paginationMode: 'offset' | 'keyset';
  nextAfterId: number | null;
}

// Transforma normalize Pagination para o formato necessario.
export function normalizePagination(input: PaginationInput = {}): Pagination {
  const page = input.page ?? DEFAULT_PAGE;
  const pageSize = input.pageSize ?? DEFAULT_PAGE_SIZE;

  if (!Number.isSafeInteger(page) || page < 1 || page > MAX_PAGE_NUMBER) {
    throw new ValidationError(`page deve ser um inteiro entre 1 e ${MAX_PAGE_NUMBER}.`, {
      page: `Informe um inteiro entre 1 e ${MAX_PAGE_NUMBER}.`,
    });
  }
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > MAX_PAGE_SIZE) {
    throw new ValidationError(`pageSize deve ser um inteiro entre 1 e ${MAX_PAGE_SIZE}.`, {
      pageSize: `Informe um inteiro entre 1 e ${MAX_PAGE_SIZE}.`,
    });
  }
  if ((page - 1) * pageSize > MAX_PAGINATION_OFFSET) {
    throw new ValidationError(`O deslocamento máximo é de ${MAX_PAGINATION_OFFSET} itens.`, {
      page: `A combinação de page e pageSize não pode ultrapassar ${MAX_PAGINATION_OFFSET} itens.`,
    });
  }

  const pagination: Pagination = { page, pageSize };
  if (Number.isSafeInteger(input.afterId) && (input.afterId as number) > 0) {
    pagination.afterId = input.afterId;
  }
  return pagination;
}

// Implementa a operacao pagination Offset.
export function paginationOffset(pagination: Pagination): number {
  return (pagination.page - 1) * pagination.pageSize;
}

// Cria ou converte to Paginated View para o formato esperado.
export function toPaginatedView<T>(
  items: T[],
  total: number,
  pagination: Pagination,
  nextAfterId: number | null = null,
): PaginatedView<T> {
  return {
    items,
    page: pagination.page,
    pageSize: pagination.pageSize,
    total,
    totalPages: Math.ceil(total / pagination.pageSize),
    paginationMode: pagination.afterId === undefined ? 'offset' : 'keyset',
    nextAfterId,
  };
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
