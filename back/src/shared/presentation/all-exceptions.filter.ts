// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Trata e transforma excecoes relacionadas a all exceptions filter.
import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { Response } from 'express';
import { DomainError, ValidationError } from '../domain/errors';

const STATUS_BY_CODE: Record<string, number> = {
  VALIDATION_ERROR: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  RANGE_NOT_SATISFIABLE: 416,
  PRECONDITION_FAILED: 412,
};

const ERROR_BY_STATUS: Record<number, string> = {
  400: 'VALIDATION_ERROR',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  413: 'PAYLOAD_TOO_LARGE',
  412: 'PRECONDITION_FAILED',
  416: 'RANGE_NOT_SATISFIABLE',
  429: 'TOO_MANY_REQUESTS',
};

// Implementa a operacao http Exception Message.
function httpExceptionMessage(exception: HttpException): string {
  const body = exception.getResponse();
  const message = typeof body === 'object' && body !== null && 'message' in body
    ? body.message
    : body;
  if (Array.isArray(message)) return message.join('; ');
  return typeof message === 'string' ? message : exception.message;
}

/** ☆ ★ ✮
 * Único lugar que transforma erros em respostas HTTP.
 * Erros inesperados são logados (com stack) mas o cliente recebe uma mensagem genérica,
 * para não vazar detalhes internos (SQL, caminhos, etc.).
 ☆ ★ ✮ */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exceptions');

  // Implementa a operacao catch da classe AllExceptionsFilter.
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = typeof ctx.getRequest === 'function'
      ? ctx.getRequest<{ headers?: Record<string, string | string[] | undefined> }>()
      : undefined;
    const requestIdHeader = req?.headers?.['x-request-id'];
    const requestId = Array.isArray(requestIdHeader) ? requestIdHeader[0] : requestIdHeader;
    if (requestId) res.setHeader('x-request-id', requestId);
    if (res.headersSent) return;

    if (exception instanceof DomainError) {
      const status = STATUS_BY_CODE[exception.code] ?? 400;
      const fields = exception instanceof ValidationError && Object.keys(exception.fields ?? {}).length > 0
        ? { fields: exception.fields }
        : {};
      res.status(status).json({
        error: exception.code,
        message: exception.message,
        ...fields,
        ...(requestId ? { requestId } : {}),
      });
      return;
    }
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      res.status(status).json({
        error: ERROR_BY_STATUS[status] ?? 'HTTP_ERROR',
        message: httpExceptionMessage(exception),
        ...(requestId ? { requestId } : {}),
      });
      return;
    }
    this.logger.error(exception instanceof Error ? `${requestId ?? 'no-request-id'} ${exception.stack}` : `${requestId ?? 'no-request-id'} ${String(exception)}`);
    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message: 'Erro interno do servidor.',
      ...(requestId ? { requestId } : {}),
    });
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
