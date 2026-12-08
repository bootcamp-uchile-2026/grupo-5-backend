import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { RequestContext } from '../context/request-context';
import {
  ocultarEnUrl,
  ocultarSensibles,
  requestIdValido,
} from '../logging/sensibles';

/**
 * Trazabilidad de las peticiones:
 *  - Genera el id de la petición (o reutiliza el x-request-id válido que envía
 *    el cliente) y lo devuelve en el header x-request-id de la respuesta.
 *  - Lo deja en RequestContext, así todos los logs que se generen durante la
 *    petición (services, guards, filtro de errores) lo incluyen.
 *  - Log de entrada: método, ruta y body, con contraseñas y tokens ocultos.
 *  - Log de salida: código de respuesta y tiempo de ejecución, tanto en el flujo
 *    correcto como en el de error.
 */
@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction): void {
    const requestId =
      requestIdValido(req.headers['x-request-id']) ?? randomUUID();
    res.setHeader('x-request-id', requestId);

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
