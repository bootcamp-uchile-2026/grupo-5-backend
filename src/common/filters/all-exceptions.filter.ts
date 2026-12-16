import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { EntityNotFoundError, QueryFailedError } from 'typeorm';
import { RequestContext } from '../context/request-context';
import { AppException } from '../exceptions/app.exceptions';
import { ocultarEnUrl } from '../logging/sensibles';

interface ErrorResuelto {
  statusCode: number;
  errorCode: string;
  message: string;
  detalles?: string[];
}

const CODIGO_POR_ESTADO: Record<number, string> = {
  400: 'VALIDATION_ERROR',
  401: 'NO_AUTORIZADO',
  403: 'PERMISO_DENEGADO',
  404: 'RUTA_NO_ENCONTRADA',
  409: 'CONFLICTO',
  413: 'ARCHIVO_DEMASIADO_GRANDE',
  415: 'TIPO_ARCHIVO_NO_PERMITIDO',
  429: 'DEMASIADAS_SOLICITUDES',
  503: 'SERVICIO_NO_DISPONIBLE',
};

/** Mensajes de JSON.parse cuando el body no es JSON válido. */
const MENSAJE_JSON_INVALIDO =
  /JSON|Unexpected (token|end|non-whitespace)|Expected (property name|',')|Bad control character|Unterminated string/i;

/**
 * El lector de JSON rechazó el body. NestJS lo entrega como un
 * BadRequestException con el texto interno de JSON.parse (un string), a
 * diferencia del ValidationPipe, que siempre entrega una lista de mensajes.
 */
const esJsonInvalido = (exception: unknown): boolean => {
  if ((exception as { type?: string })?.type === 'entity.parse.failed')
    return true;
  if (
    !(exception instanceof HttpException) ||
    exception instanceof AppException ||
    exception.getStatus() !== 400
  )
    return false;
  const cuerpo = exception.getResponse();
  const mensaje =
    typeof cuerpo === 'object' && cuerpo !== null
      ? (cuerpo as { message?: unknown }).message
      : cuerpo;
  return typeof mensaje === 'string' && MENSAJE_JSON_INVALIDO.test(mensaje);
};

/** Mensajes en español para errores estándar cuyo texto original viene en inglés. */
const MENSAJE_POR_ESTADO: Record<number, string> = {
  429: 'Demasiados intentos. Espera un minuto antes de volver a intentarlo',
};

/**
 * Captura cualquier excepción (de negocio, de validación o inesperada) y la
 * transforma en una respuesta HTTP con una única estructura (ErrorResponseDto).
 * El stack trace nunca se expone al cliente: solo queda en los logs.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('ExceptionsHandler');

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const requestId =
      RequestContext.requestId ??
      String(response.getHeader('x-request-id') ?? 'unknown');

    const { statusCode, errorCode, message, detalles } =
      this.resolve(exception);
    const ruta = ocultarEnUrl(request.originalUrl);
    const evento = {
      message: `${request.method} ${ruta} -> ${statusCode} ${errorCode}: ${message}`,
      requestId,
      metodo: request.method,
      ruta,
      estado: statusCode,
      error: errorCode,
    };

    if (statusCode >= 500) {
      // El stack solo interesa en errores inesperados, no en los de negocio (p. ej. pasarela caída).
      const stack =
        exception instanceof AppException
          ? undefined
          : ((exception as Error)?.stack ?? String(exception));
      this.logger.error({ ...evento, stack });
    } else {
      this.logger.warn(evento);
    }

    response.status(statusCode).json({
      statusCode,
      error: errorCode,
      message,
      ...(detalles?.length ? { detalles } : {}),
      timestamp: new Date().toISOString(),
      path: ruta,
      requestId,
    });
  }

  private resolve(exception: unknown): ErrorResuelto {
    if (esJsonInvalido(exception)) {
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        errorCode: 'JSON_INVALIDO',
        message: 'El body no es un JSON válido',
      };
    }

    if (exception instanceof AppException) {
      return {
        statusCode: exception.getStatus(),
        errorCode: exception.errorCode,
        message: exception.message,
        detalles: exception.detalles,
      };
    }

    // Errores del ValidationPipe u otras HttpException estándar de Nest.
    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const body = exception.getResponse();
      const original =
        typeof body === 'object' && body !== null
          ? (body as { message?: unknown }).message
          : body;
      if (Array.isArray(original)) {
        return {
          statusCode,
          errorCode: 'VALIDATION_ERROR',
          message: 'Los datos enviados no son válidos',
          detalles: original.map(String),
        };
      }
      return {
        statusCode,
        errorCode: CODIGO_POR_ESTADO[statusCode] ?? 'ERROR_HTTP',
        message:
          MENSAJE_POR_ESTADO[statusCode] ??
          (typeof original === 'string' ? original : exception.message),
      };
    }

    // Restricciones que detecta PostgreSQL: unicidad (carrera entre dos
    // peticiones) y llaves foráneas (borrar algo que todavía tiene datos asociados).
    if (exception instanceof QueryFailedError) {
      const codigo = (exception.driverError as { code?: string })?.code;
      if (codigo === '23505') {
        return {
          statusCode: HttpStatus.CONFLICT,
          errorCode: 'CONFLICTO',
          message: 'El recurso ya existe',
        };
      }
      if (codigo === '23503') {
        // La misma restricción falla al borrar algo en uso o al guardar una
        // referencia a algo que no existe: el detalle de PostgreSQL lo distingue.
        const detalle = String(
          (exception.driverError as { detail?: string })?.detail ?? '',
        );
        return /is still referenced/i.test(detalle)
          ? {
              statusCode: HttpStatus.CONFLICT,
              errorCode: 'RECURSO_EN_USO',
              message: 'No se puede eliminar porque tiene datos asociados',
            }
          : {
              statusCode: HttpStatus.BAD_REQUEST,
              errorCode: 'REFERENCIA_INEXISTENTE',
              message: 'Uno de los datos referenciados no existe',
            };
      }
      // Restricción CHECK de la base: el dato no cumple una regla del modelo.
      if (codigo === '23514') {
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          errorCode: 'DATOS_INVALIDOS',
          message: 'Los datos no cumplen las reglas del modelo',
        };
      }
    }

    // findOneOrFail y similares: el recurso no existe.
    if (exception instanceof EntityNotFoundError) {
      return {
        statusCode: HttpStatus.NOT_FOUND,
        errorCode: 'RECURSO_NO_ENCONTRADO',
        message: 'El recurso solicitado no existe',
      };
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      errorCode: 'ERROR_INTERNO',
      message: 'Ocurrió un error interno inesperado',
    };
  }
}
