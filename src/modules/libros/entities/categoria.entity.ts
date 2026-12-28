import { Check, Column, Entity, PrimaryColumn } from 'typeorm';

export enum TipoCategoria {
  GENERO = 'GENERO',
  TEMATICA = 'TEMATICA',
}

/**
 * Categoría de los menús Catálogo y Descubre (diseño de UX). Los libros la
 * referencian por nombre en libros.categorias. La carga la migración
 * CategoriasMenu y la lee GET /libros/categorias.
 */
@Entity('categorias')
@Check('categorias_tipo_check', `tipo IN ('GENERO', 'TEMATICA')`)
export class Categoria {
  @PrimaryColumn({ type: 'varchar', length: 60 })
  nombre: string;

  @Column({ type: 'varchar', length: 20 })
  tipo: TipoCategoria;

  /** Columna del menú, p. ej. "Ficción" o "Para compartir". */
  @Column({ type: 'varchar', length: 60 })
  grupo: string;

  @Column({ type: 'int', default: 0 })
  orden: number;
}
