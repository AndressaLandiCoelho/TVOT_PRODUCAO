// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Testes automatizados que verificam o comportamento de all exceptions filter.
import { ArgumentsHost } from '@nestjs/common';
import { ValidationError } from '../domain/errors';
import { AllExceptionsFilter } from './all-exceptions.filter';

describe('AllExceptionsFilter', () => {
  it('returns the stable validation contract without HTTP implementation details', () => {
    const response = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const host = {
      switchToHttp: () => ({ getResponse: () => response }),
    } as unknown as ArgumentsHost;

    new AllExceptionsFilter().catch(
      new ValidationError('Horário inválido.', { endTime: 'Deve ser posterior ao início' }),
      host,
    );

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({
      error: 'VALIDATION_ERROR',
      message: 'Horário inválido.',
      fields: { endTime: 'Deve ser posterior ao início' },
    });
  });
});
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
