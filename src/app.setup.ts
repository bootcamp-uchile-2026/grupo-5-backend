import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { asignarRequestId } from './common/middleware/request-id';
import { mensajesValidacion } from './common/validacion/mensajes-validacion';
import { origenesPermitidos } from './config/origenes';
import {
  RUTA_PUBLICA_IMAGENES,
  directorioImagenes,
} from './modules/imagenes/almacenamiento';

/**
 * Configuración común de la aplicación HTTP. La usan main.ts y las pruebas
 * e2e, para que ambas ejerciten exactamente la misma API.
 */
export function configurarApp(app: NestExpressApplication): void {
  const config = app.get(ConfigService);

  // Detrás de un proxy (Caddy) req.protocol y req.secure reflejan el HTTPS real.
  app.set('trust proxy', 1);
  // Primero el id de la petición y después el lector del body (la app se crea
  // con bodyParser: false): un JSON inválido también queda con su x-request-id.
  app.use(asignarRequestId);
  app.useBodyParser('json', { limit: '1mb' });
  app.useBodyParser('urlencoded', { extended: true, limit: '1mb' });
  // Headers de seguridad (HSTS, nosniff, frameguard, sin X-Powered-By...).
  // Sin CSP: la API solo entrega JSON e imágenes, y Swagger UI usa scripts en
  // línea. Las imágenes de /uploads se pueden mostrar desde la Web y Mobile.
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.use(cookieParser());

  // Validación de entrada: rechaza campos no declarados en el DTO y aplica
  // las conversiones de tipo declaradas (@Type) en query params y body.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      // Detalle de cada error en español.
      exceptionFactory: (errores) =>
        new BadRequestException(mensajesValidacion(errores)),
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());

  // credentials: true permite que el navegador envíe y reciba las cookies de
  // sesión. Con CORS_ORIGIN=* se refleja el origen que llega (solo desarrollo).
  const origenes = origenesPermitidos(config.get<string>('CORS_ORIGIN', '*'));
  app.enableCors({
    origin: origenes ?? true,
    credentials: true,
    exposedHeaders: ['x-request-id'],
  });

  // Servidor de archivos estáticos para las imágenes subidas.
  app.useStaticAssets(directorioImagenes(config), {
    prefix: `${RUTA_PUBLICA_IMAGENES}/`,
    maxAge: '7d',
    index: false,
    dotfiles: 'deny',
  });

  app.enableShutdownHooks();
}
