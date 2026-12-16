import { Logger } from '@nestjs/common';
import fuente from '../data-source';
import { cargarDatosPrueba, SEMILLAS } from './index';

/**
 * Carga los datos de prueba: npm run db:seed
 *
 * En producción (NODE_ENV=production) se niega, salvo que se confirme con
 * --confirmar: sirve para preparar el servidor de demostración a propósito,
 * nunca por accidente.
 *   docker compose exec api npm run db:seed -- --confirmar
 */
async function main(): Promise<void> {
  const logger = new Logger('DatosPrueba');
  const confirmado = process.argv.includes('--confirmar');
  if (process.env.NODE_ENV === 'production' && !confirmado) {
    logger.error(
      'NODE_ENV=production: los datos de prueba no se cargan. ' +
        'Si es un servidor de demostración, ejecuta: npm run db:seed -- --confirmar',
    );
    process.exitCode = 1;
    return;
  }
  await fuente.initialize();
  try {
    await cargarDatosPrueba(fuente);
    logger.log(
      `Datos de prueba cargados: ${SEMILLAS.map((s) => s.constructor.name).join(', ')}`,
    );
  } finally {
    await fuente.destroy();
  }
}

main().catch((error: Error) => {
  new Logger('DatosPrueba').error(error.message, error.stack);
  process.exitCode = 1;
});
