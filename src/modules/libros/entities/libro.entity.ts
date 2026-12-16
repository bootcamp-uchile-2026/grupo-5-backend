import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';

export enum FormatoLibro {
  FISICO = 'FISICO',
  EBOOK = 'EBOOK',
  AUDIOLIBRO = 'AUDIOLIBRO',
}

export enum EstadoLibro {
  DISPONIBLE = 'DISPONIBLE',
  PREVENTA = 'PREVENTA',
}

@Entity('libros')
@Unique('libros_isbn_key', ['isbn'])
@Check('libros_precio_check', 'precio > 0')
@Check('libros_stock_check', 'stock >= 0')
@Check(
  'libros_precio_anterior_check',
  'precio_anterior IS NULL OR precio_anterior > precio',
)
@Check('libros_paginas_check', 'paginas IS NULL OR paginas > 0')
@Check('libros_formato_check', `formato IN ('FISICO', 'EBOOK', 'AUDIOLIBRO')`)
@Check('libros_estado_check', `estado IN ('DISPONIBLE', 'PREVENTA')`)
@Index('idx_libros_precio', ['precio'])
@Index('idx_libros_fecha_ingreso', ['fechaIngreso'])
@Index('idx_libros_ventas', ['ventas'])
// Índices que TypeORM no sabe describir (GIN sobre arreglos y sobre
// LOWER(columna) para los filtros sin mayúsculas): los crean las migraciones y
// TypeORM no los toca.
@Index('idx_libros_categorias', { synchronize: false })
@Index('idx_libros_etiquetas', { synchronize: false })
@Index('idx_libros_genero', { synchronize: false })
@Index('idx_libros_subgenero', { synchronize: false })
@Index('idx_libros_editorial', { synchronize: false })
export class Libro {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 13 })
  isbn: string;

  @Column({ type: 'varchar', length: 200 })
  titulo: string;

  @Column({ type: 'varchar', length: 120 })
  autor: string;

  @Column({ type: 'varchar', length: 60 })
  genero: string;

  @Column({ name: 'descripcion', type: 'text', nullable: true })
  sinopsis: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  editorial: string | null;

  @Column({ name: 'anio_publicacion', type: 'int', nullable: true })
  anioPublicacion: number | null;

  @Column({ type: 'varchar', length: 20, default: FormatoLibro.FISICO })
  formato: FormatoLibro;

  @Column({ type: 'varchar', length: 20, default: EstadoLibro.DISPONIBLE })
  estado: EstadoLibro;

  /** Precio en pesos chilenos (CLP), sin decimales. */
  @Column({ type: 'int' })
  precio: number;

  @Column({ type: 'int', default: 0 })
  stock: number;

  @Column({ name: 'portada_url', type: 'text', nullable: true })
  portadaUrl: string | null;

  /** Precio antes del descuento (CLP). Si existe, el libro está "en oferta". */
  @Column({ name: 'precio_anterior', type: 'int', nullable: true })
  precioAnterior: number | null;

  @Column({ type: 'varchar', length: 60, nullable: true })
  subgenero: string | null;

  @Column({ type: 'varchar', length: 40, nullable: true })
  encuadernacion: string | null;

  @Column({ type: 'int', nullable: true })
  paginas: number | null;

  @Column({ type: 'varchar', length: 40, nullable: true })
  dimensiones: string | null;

  @Column('text', { array: true, default: [] })
  etiquetas: string[];

  /** Géneros y temáticas del menú de UX (tabla categorias). */
  @Column('text', { array: true, default: [] })
  categorias: string[];

  @Column({ name: 'video_url', type: 'text', nullable: true })
  videoUrl: string | null;

  @Column('text', { array: true, default: [] })
  galeria: string[];

  /** Promedio de las reseñas (0 a 5); lo mantiene el módulo de reseñas. */
  @Column({
    type: 'numeric',
    precision: 2,
    scale: 1,
    default: 0,
    transformer: { to: (v: number) => v, from: (v: string) => Number(v) },
  })
  calificacion: number;

  /** Cantidad de reseñas. */
  @Column({ type: 'int', default: 0 })
  opiniones: number;

  /** Unidades vendidas (históricas + pedidos pagados). */
  @Column({ type: 'int', default: 0 })
  ventas: number;

  /** Borrado lógico: los pedidos históricos siguen apuntando al libro. */
  @Column({ default: true })
  activo: boolean;

  @CreateDateColumn({ name: 'fecha_ingreso', type: 'timestamptz' })
  fechaIngreso: Date;
}
