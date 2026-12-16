import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Entrega final · Imágenes con ruta relativa.
 *
 * Las imágenes subidas se guardaban con la URL completa del servidor
 * (http://3.131.220.134:3000/uploads/<archivo>), que deja de servir al cambiar
 * de dominio o al pasar a HTTPS. Desde ahora se guarda solo /uploads/<archivo>
 * y Web y Mobile la combinan con la URL base de la API.
 *
 * Solo se cambian las URL propias (las que contienen /uploads/); las portadas
 * externas (Open Library) siguen siendo URL completas.
 */
export class ImagenesRutaRelativa1796947200001 implements MigrationInterface {
  name = 'ImagenesRutaRelativa1796947200001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const relativa = `regexp_replace(%s, '^https?://[^/]+(/uploads/)', '\\1')`;
    await queryRunner.query(
      `UPDATE imagenes SET url = ${relativa.replace('%s', 'url')} WHERE url ~ '^https?://[^/]+/uploads/'`,
    );
    await queryRunner.query(
      `UPDATE libros SET portada_url = ${relativa.replace('%s', 'portada_url')} WHERE portada_url ~ '^https?://[^/]+/uploads/'`,
    );
    await queryRunner.query(`
      UPDATE libros
         SET galeria = ARRAY(SELECT ${relativa.replace('%s', 'g')} FROM unnest(galeria) AS g)
       WHERE EXISTS (SELECT 1 FROM unnest(galeria) AS g WHERE g ~ '^https?://[^/]+/uploads/')`);
  }

  public async down(): Promise<void> {
    // No se revierte: el dominio antiguo no se puede reconstruir con certeza, y
    // las rutas relativas siguen funcionando con cualquier URL base.
  }
}
