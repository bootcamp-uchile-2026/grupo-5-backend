import { LoggerService } from '@nestjs/common';
import { WinstonModule } from 'nest-winston';
import { resolve } from 'node:path';
import { format, transports } from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import { RequestContext } from '../context/request-context';
import { esCampoSensible, ocultarSensibles } from './sensibles';

/**
 * Logger de la aplicación (Winston), usado por todos los `Logger` de NestJS.
 *
 *  - Consola: una línea legible por evento (lo que muestra `docker compose logs`).
 *  - Archivos en LOG_DIR, en JSON y con rotación diaria:
 *      leeconnos-AAAA-MM-DD.log          todos los eventos desde LOG_LEVEL
 *      leeconnos-error-AAAA-MM-DD.log    solo los errores
 *    Los archivos de días anteriores se comprimen (.gz) y se borran después de
 *    LOG_RETENCION (14 días por defecto).
 *  - Cada evento lleva el requestId de la petición en curso (x-request-id),
 *    también los que se generan dentro de los services, así que todos los
 *    eventos de una misma petición se pueden filtrar juntos.
 *  - Los metadatos pasan por ocultarSensibles: contraseñas, tokens y secretos
 *    nunca llegan a la consola ni a los archivos.
 *
 * Variables: LOG_LEVEL (info), LOG_DIR (logs), LOG_RETENCION (14d) y
 * LOG_ARCHIVOS (true; false para escribir solo en consola).
 */

/** Agrega el requestId de la petición en curso y oculta datos sensibles. */
const contexto = format((info) => {
  info.requestId ??= RequestContext.requestId;
  // nest-winston entrega el stack como arreglo ([undefined] si no hay).
  if (Array.isArray(info.stack)) {
    const stack = (info.stack as unknown[]).filter(Boolean).join('\n');
    if (stack) info.stack = stack;
    else delete info.stack;
  }
  for (const clave of Object.keys(info)) {
    if (clave === 'message' || clave === 'level' || clave === 'stack') continue;
    info[clave] = esCampoSensible(clave)
      ? '***'
      : ocultarSensibles(info[clave]);
  }
  return info;
});

const texto = (valor: unknown) =>
  typeof valor === 'string' ? valor : JSON.stringify(valor);

const lineaConsola = format.printf((info) => {
  const contextoNest = info.context ? ` [${texto(info.context)}]` : '';
  const id = info.requestId ? ` [${texto(info.requestId)}]` : '';
  const stack = info.stack ? `\n${texto(info.stack)}` : '';
  return `${texto(info.timestamp)} ${info.level.toUpperCase().padEnd(5)}${contextoNest}${id} ${texto(info.message)}${stack}`;
});

export function opcionesArchivoLog(env: NodeJS.ProcessEnv = process.env) {
  return {
    dirname: resolve(env.LOG_DIR || 'logs'),
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxFiles: env.LOG_RETENCION || '14d',
  };
}

export function crearLogger(
  env: NodeJS.ProcessEnv = process.env,
): LoggerService {
  const nivel = env.LOG_LEVEL || 'info';
  const json = format.combine(contexto(), format.timestamp(), format.json());

  const destinos: Array<
    InstanceType<typeof transports.Console> | DailyRotateFile
  > = [
    new transports.Console({
      format: format.combine(contexto(), format.timestamp(), lineaConsola),
    }),
  ];
  if (env.LOG_ARCHIVOS !== 'false') {
    const archivo = opcionesArchivoLog(env);
    destinos.push(
      new DailyRotateFile({
        ...archivo,
        filename: 'leeconnos-%DATE%.log',
        format: json,
      }),
      new DailyRotateFile({
        ...archivo,
        filename: 'leeconnos-error-%DATE%.log',
        level: 'error',
        format: json,
      }),
    );
  }

  return WinstonModule.createLogger({ level: nivel, transports: destinos });
}
