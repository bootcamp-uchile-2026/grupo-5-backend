import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { RequestContext } from '../context/request-context';
import { ocultarEnUrl, ocultarSensibles } from '../logging/sensibles';

/**
 * Trazabilidad de las peticiones:
 *  - Usa el id que asignó asignarRequestId (primer middleware de la app), que
 *    ya está en RequestContext y en el header x-request-id de la respuesta.
 *  - Log de entrada: método, ruta y body, con contraseñas y tokens ocultos.
 *  - Log de salida: código de respuesta y tiempo de ejecución, tanto en el flujo
 *    correcto como en el de error.
 */
@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction): void {
    const requestId = RequestContext.requestId ?? randomUUID();

    const inicio = process.hrtime.bigint();
    const ruta = ocultarEnUrl(req.originalUrl);
    const cuerpo: unknown = req.body;
    const tieneBody =
      !!cuerpo && typeof cuerpo === 'object' && Object.keys(cuerpo).length > 0;

    RequestContext.run({ requestId }, () => {
      this.logger.log({
        message: `--> ${req.method} ${ruta}`,
        requestId,
        metodo: req.method,
        ruta,
        ...(tieneBody ? { body: ocultarSensibles(cuerpo) } : {}),
      });
      res.on('finish', () => {
        const duracionMs = Number(process.hrtime.bigint() - inicio) / 1_000_000;
        this.logger.log({
          message: `<-- ${req.method} ${ruta} ${res.statusCode} ${duracionMs.toFixed(1)}ms`,
          requestId,
          metodo: req.method,
          ruta,
          estado: res.statusCode,
          duracionMs: Number(duracionMs.toFixed(1)),
        });
      });
      next();
    });
  }
}
