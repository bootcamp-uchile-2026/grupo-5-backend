import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { RequestContext } from '../context/request-context';
import { requestIdValido } from '../logging/sensibles';

/**
 * Primer middleware de la aplicación, antes del lector de JSON: asigna el id
 * de la petición (el x-request-id válido que envía el cliente o un UUID nuevo),
 * lo devuelve en el header x-request-id y lo deja en RequestContext para todo
 * lo que ocurra después, incluido un body con JSON inválido.
 */
export function asignarRequestId(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const requestId =
    requestIdValido(req.headers['x-request-id']) ?? randomUUID();
  req.headers['x-request-id'] = requestId;
  res.setHeader('x-request-id', requestId);
  RequestContext.run({ requestId }, () => next());
}
