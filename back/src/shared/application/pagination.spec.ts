// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testes automatizados que verificam o comportamento de pagination.
import { ValidationError } from '../domain/errors';
import { normalizePagination, toPaginatedView } from './pagination';

describe('pagination', () => {
  it('uses the consistent first-page defaults and returns page metadata', () => {
    const pagination = normalizePagination();

    expect(pagination).toEqual({ page: 1, pageSize: 20 });
    expect(toPaginatedView(['entry'], 21, { page: 2, pageSize: 20 })).toEqual({
      items: ['entry'],
      page: 2,
      pageSize: 20,
      total: 21,
      totalPages: 2,
      paginationMode: 'offset',
      nextAfterId: null,
    });
  });

  it('rejects invalid page sizes with a field-level validation error', () => {
    expect(() => normalizePagination({ pageSize: 101 })).toThrow(
      expect.objectContaining<Partial<ValidationError>>({
        code: 'VALIDATION_ERROR',
        fields: { pageSize: 'Informe um inteiro entre 1 e 100.' },
      }),
    );
  });

  it('aceita afterId como keyset sem deslocamento profundo', () => {
    expect(normalizePagination({ page: 1, pageSize: 20, afterId: 950 })).toMatchObject({
      page: 1,
      pageSize: 20,
      afterId: 950,
    });
  });

  it('caps the maximum offset to avoid unbounded deep-page reads', () => {
    expect(() => normalizePagination({ page: 1002, pageSize: 100 })).toThrow(
      expect.objectContaining({
        code: 'VALIDATION_ERROR',
        fields: { page: 'A combinação de page e pageSize não pode ultrapassar 100000 itens.' },
      }),
    );
  });
});
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
