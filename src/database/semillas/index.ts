import { DataSource } from 'typeorm';
import { DatosPruebaIniciales1788220800001 } from './1788220800001-DatosPruebaIniciales';
import { DatosPruebaHito31792022400001 } from './1792022400001-DatosPruebaHito3';
import { DatosPruebaCierreHito31794355200001 } from './1794355200001-DatosPruebaCierreHito3';

/**
 * Datos de prueba para desarrollo y demostraciones: cuentas de prueba, libros,
 * libreros, reseñas, cupones y un club de lectura.
 *
 * No son migraciones: la API no los carga al arrancar, así que nunca llegan a
 * un ambiente real por accidente. Se cargan a mano con npm run db:seed.
 *
 * Cada archivo es idempotente (ON CONFLICT DO NOTHING y UPDATE solo sobre campos
 * vacíos): volver a ejecutarlo no duplica ni pisa datos.
 */
export const SEMILLAS = [
  new DatosPruebaIniciales1788220800001(),
  new DatosPruebaHito31792022400001(),
  new DatosPruebaCierreHito31794355200001(),
];

/** Carga todos los datos de prueba en una sola transacción: todo o nada. */
export async function cargarDatosPrueba(dataSource: DataSource): Promise<void> {
  const runner = dataSource.createQueryRunner();
  await runner.startTransaction();
  try {
    for (const semilla of SEMILLAS) await semilla.up(runner);
    await runner.commitTransaction();
  } catch (error) {
    await runner.rollbackTransaction();
    throw error;
  } finally {
    await runner.release();
  }
}
