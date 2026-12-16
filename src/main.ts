import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { configurarApp } from './app.setup';
import { VERSION_APP } from './config/version';
import { crearLogger } from './common/logging/logger';

// Las variables del .env se cargan antes de crear el logger, que las usa
// (LOG_DIR, LOG_LEVEL...). En Docker ya vienen en el entorno.
try {
  process.loadEnvFile();
} catch {
  // Sin archivo .env: se usan las variables del entorno.
}

async function bootstrap() {
  // Sin el lector de JSON por defecto: configurarApp lo registra después de
  // asignar el x-request-id, para que un JSON inválido también lo tenga.
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: crearLogger(),
    bodyParser: false,
  });
  const config = app.get(ConfigService);

  configurarApp(app);

  const swagger = new DocumentBuilder()
    .setTitle('LeeConNos API')
    .setDescription(
      'API del e-commerce de libros LeeConNos — Entrega final.\n\n' +
        '**Funcional sobre PostgreSQL:** auth (JWT con refresh, verificación de correo, recuperación de contraseña, ' +
        'Google y Facebook), usuarios, catálogo con filtros y categorías del menú, carrito, cupones, pedidos ' +
        '(también como invitado), reseñas, libreros, recomendaciones, listas de deseos, club de lectura y newsletter.\n\n' +
        '**Correos:** se envían por SMTP si `SMTP_HOST` está configurado; si no, quedan en el log.\n\n' +
        '**Dummy con reglas predecibles:** costo de envío, pago y seguimiento.\n\n' +
        '**Imágenes:** las URL propias son rutas relativas (`/uploads/...`) que se combinan con la URL base de la API.\n\n' +
        'Todos los errores usan la estructura `ErrorResponseDto` y toda respuesta incluye el header `x-request-id`.',
    )
    .setVersion(VERSION_APP)
    .addBearerAuth()
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, swagger), {
    swaggerOptions: { persistAuthorization: true },
  });

  const port = Number(config.get('PORT', 3000));
  await app.listen(port, '0.0.0.0');
  Logger.log(
    `LeeConNos API escuchando en el puerto ${port} — Swagger en /docs`,
    'Bootstrap',
  );
}

void bootstrap();
