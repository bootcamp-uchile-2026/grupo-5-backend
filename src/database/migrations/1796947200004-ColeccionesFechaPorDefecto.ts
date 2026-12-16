import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Entrega final · Entidades y migraciones describen el mismo modelo.
 *
 * colecciones.publicada_en tenía DEFAULT CURRENT_DATE. TypeORM escribe ese
 * valor como ('now'::text)::date, que significa lo mismo, pero al comparar los
 * textos migration:generate proponía cambiarlo. Se deja la forma de TypeORM
 * para que la comparación entre entidades y base no encuentre diferencias.
 */
export class ColeccionesFechaPorDefecto1796947200004 implements MigrationInterface {
  name = 'ColeccionesFechaPorDefecto1796947200004';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE colecciones ALTER COLUMN publicada_en SET DEFAULT ('now'::text)::date`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE colecciones ALTER COLUMN publicada_en SET DEFAULT CURRENT_DATE',
    );
  }
}
