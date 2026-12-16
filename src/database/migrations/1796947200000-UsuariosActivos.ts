import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Entrega final · HU13 Gestión de usuarios:
 *  - usuarios.activo: un ADMIN puede deshabilitar una cuenta sin borrarla.
 *    Una cuenta deshabilitada no puede iniciar sesión ni renovar su sesión, y
 *    conserva sus pedidos, reseñas y demás datos.
 */
export class UsuariosActivos1796947200000 implements MigrationInterface {
  name = 'UsuariosActivos1796947200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS activo BOOLEAN NOT NULL DEFAULT TRUE`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE usuarios DROP COLUMN IF EXISTS activo`,
    );
  }
}
