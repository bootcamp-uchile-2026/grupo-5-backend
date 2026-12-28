import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Entrega final · Categorías del menú de la tienda.
 *
 * Son datos que la aplicación necesita para funcionar (los menús Catálogo y
 * Descubre los arma GET /libros/categorias), no datos de prueba: por eso quedan
 * en una migración. Los datos de prueba se cargan aparte con npm run db:seed.
 * En una base que ya las tiene no cambia nada (ON CONFLICT DO NOTHING).
 */
export class CategoriasMenu1796947200002 implements MigrationInterface {
  name = 'CategoriasMenu1796947200002';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
-- Menú de UX (Figma: Componentes Global, nodes 2294:20831 y 2294:20860).
INSERT INTO categorias (nombre, tipo, grupo, orden) VALUES
  ('Literatura contemporánea', 'GENERO', 'Ficción', 1), ('Misterio y thriller', 'GENERO', 'Ficción', 2),
  ('Fantasía', 'GENERO', 'Ficción', 3), ('Ciencia ficción', 'GENERO', 'Ficción', 4),
  ('Romance', 'GENERO', 'Ficción', 5), ('Terror', 'GENERO', 'Ficción', 6),
  ('Clásicos', 'GENERO', 'Ficción', 7), ('Distopía', 'GENERO', 'Ficción', 8),
  ('Historia', 'GENERO', 'No ficción', 1), ('Filosofía', 'GENERO', 'No ficción', 2),
  ('Ciencia', 'GENERO', 'No ficción', 3), ('Sociedad', 'GENERO', 'No ficción', 4),
  ('Biografías', 'GENERO', 'No ficción', 5), ('Ensayo', 'GENERO', 'No ficción', 6),
  ('Crónica', 'GENERO', 'No ficción', 7), ('Naturaleza', 'GENERO', 'No ficción', 8),
  ('Arte', 'GENERO', 'Arte y Diseño', 1), ('Diseño', 'GENERO', 'Arte y Diseño', 2),
  ('Fotografía', 'GENERO', 'Arte y Diseño', 3), ('Cine', 'GENERO', 'Arte y Diseño', 4),
  ('Música', 'GENERO', 'Arte y Diseño', 5), ('Arquitectura', 'GENERO', 'Arte y Diseño', 6),
  ('Ilustración', 'GENERO', 'Arte y Diseño', 7), ('Moda', 'GENERO', 'Arte y Diseño', 8),
  ('Psicología', 'GENERO', 'Bienestar', 1), ('Desarrollo personal', 'GENERO', 'Bienestar', 2),
  ('Esoterismo', 'GENERO', 'Bienestar', 3), ('Tarot y oráculos', 'GENERO', 'Bienestar', 4),
  ('Vida Saludable', 'GENERO', 'Bienestar', 5), ('Nutrición', 'GENERO', 'Bienestar', 6),
  ('Familia', 'GENERO', 'Bienestar', 7), ('Autoayuda', 'GENERO', 'Bienestar', 8),
  ('Emprendimiento', 'GENERO', 'Negocios', 1), ('Finanzas', 'GENERO', 'Negocios', 2),
  ('Economía', 'GENERO', 'Negocios', 3), ('Liderazgo', 'GENERO', 'Negocios', 4),
  ('Marketing', 'GENERO', 'Negocios', 5), ('Innovación', 'GENERO', 'Negocios', 6),
  ('Productividad', 'GENERO', 'Negocios', 7), ('Tecnología', 'GENERO', 'Negocios', 8),
  ('Enamorarse', 'TEMATICA', 'Para cada momento', 1), ('Llorar', 'TEMATICA', 'Para cada momento', 2),
  ('Reír', 'TEMATICA', 'Para cada momento', 3), ('Emocionarse', 'TEMATICA', 'Para cada momento', 4),
  ('Sentirse acompañado', 'TEMATICA', 'Para cada momento', 5), ('Inquietarse', 'TEMATICA', 'Para cada momento', 6),
  ('Darle vueltas', 'TEMATICA', 'Para pensar', 1), ('Cuestionarlo todo', 'TEMATICA', 'Para pensar', 2),
  ('Cambiar de perspectiva', 'TEMATICA', 'Para pensar', 3), ('Entender el mundo', 'TEMATICA', 'Para pensar', 4),
  ('Conocerse mejor', 'TEMATICA', 'Para pensar', 5), ('Aprender algo nuevo', 'TEMATICA', 'Para pensar', 6),
  ('Joyas escondidas', 'TEMATICA', 'Para descubrir', 1), ('Más allá del hype', 'TEMATICA', 'Para descubrir', 2),
  ('Autores por descubrir', 'TEMATICA', 'Para descubrir', 3), ('Historias que sorprenden', 'TEMATICA', 'Para descubrir', 4),
  ('Favoritos inesperados', 'TEMATICA', 'Para descubrir', 5), ('Merecen más atención', 'TEMATICA', 'Para descubrir', 6),
  ('Regalos', 'TEMATICA', 'Para compartir', 1), ('Lecturas compartidas', 'TEMATICA', 'Para compartir', 2),
  ('Para conversar', 'TEMATICA', 'Para compartir', 3), ('Para alguien especial', 'TEMATICA', 'Para compartir', 4)
ON CONFLICT DO NOTHING;
`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DELETE FROM categorias WHERE nombre = ANY($1)', [
      CATEGORIAS,
    ]);
  }
}

const CATEGORIAS = [
  'Literatura contemporánea',
  'Misterio y thriller',
  'Fantasía',
  'Ciencia ficción',
  'Romance',
  'Terror',
  'Clásicos',
  'Distopía',
  'Historia',
  'Filosofía',
  'Ciencia',
  'Sociedad',
  'Biografías',
  'Ensayo',
  'Crónica',
  'Naturaleza',
  'Arte',
  'Diseño',
  'Fotografía',
  'Cine',
  'Música',
  'Arquitectura',
  'Ilustración',
  'Moda',
  'Psicología',
  'Desarrollo personal',
  'Esoterismo',
  'Tarot y oráculos',
  'Vida Saludable',
  'Nutrición',
  'Familia',
  'Autoayuda',
  'Emprendimiento',
  'Finanzas',
  'Economía',
  'Liderazgo',
  'Marketing',
  'Innovación',
  'Productividad',
  'Tecnología',
  'Enamorarse',
  'Llorar',
  'Reír',
  'Emocionarse',
  'Sentirse acompañado',
  'Inquietarse',
  'Darle vueltas',
  'Cuestionarlo todo',
  'Cambiar de perspectiva',
  'Entender el mundo',
  'Conocerse mejor',
  'Aprender algo nuevo',
  'Joyas escondidas',
  'Más allá del hype',
  'Autores por descubrir',
  'Historias que sorprenden',
  'Favoritos inesperados',
  'Merecen más atención',
  'Regalos',
  'Lecturas compartidas',
  'Para conversar',
  'Para alguien especial',
];
