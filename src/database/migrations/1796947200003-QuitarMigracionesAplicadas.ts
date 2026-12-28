import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Entrega final · Se elimina migraciones_aplicadas.
 *
 * EsquemaHito3 la creaba para recordar qué cambios de datos ya habían corrido,
 * pero TypeORM ya lo registra en migraciones_typeorm: cada migración corre una
 * sola vez. Dos registros hacían más difícil saber en qué estado está la base.
 */
export class QuitarMigracionesAplicadas1796947200003 implements MigrationInterface {
  name = 'QuitarMigracionesAplicadas1796947200003';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS migraciones_aplicadas');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS migraciones_aplicadas (
        version     VARCHAR(60) PRIMARY KEY,
        aplicada_en TIMESTAMPTZ NOT NULL DEFAULT now()
      )`);
  }
}
