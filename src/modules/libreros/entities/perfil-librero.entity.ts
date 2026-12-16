import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Libro } from '../../libros/entities/libro.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';

/** Uno de los cinco libros indispensables del perfil (puede no estar en el catálogo). */
export interface LibroIndispensable {
  titulo: string;
  autor: string;
  libroId: string | null;
}

/** Perfil editorial de un librero: su voz propia dentro de la tienda. */
@Entity('libreros')
@Unique('libreros_slug_key', ['slug'])
// Un usuario LIBRERO tiene a lo más un perfil.
@Unique('libreros_usuario_id_key', ['usuarioId'])
export class Librero {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'usuario_id', type: 'uuid', nullable: true })
  usuarioId: string | null;

  @ManyToOne(() => Usuario, { onDelete: 'SET NULL' })
  @JoinColumn({
    name: 'usuario_id',
    foreignKeyConstraintName: 'libreros_usuario_id_fkey',
  })
  usuario?: Usuario | null;

  /** Id legible para la URL, p. ej. "gregorio-samsa". */
  @Column({ type: 'varchar', length: 80 })
  slug: string;

  @Column({ type: 'varchar', length: 120 })
  nombre: string;

  @Column({ name: 'nombre_corto', type: 'varchar', length: 60 })
  nombreCorto: string;

  @Column({ type: 'text', nullable: true })
  cita: string | null;

  @Column({ type: 'text' })
  biografia: string;

  @Column({ name: 'foto_url', type: 'text', nullable: true })
  fotoUrl: string | null;

  @Column('text', { array: true, default: () => "'{}'" })
  etiquetas: string[];

  @Column('text', { array: true, default: () => "'{}'" })
  estilos: string[];

  @Column('text', {
    name: 'autores_favoritos',
    array: true,
    default: () => "'{}'",
  })
  autoresFavoritos: string[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  indispensables: LibroIndispensable[];

  @Column({ default: true })
  activo: boolean;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;
}

/** Libro del catálogo recomendado por un librero, con su nota personal. */
@Entity('recomendaciones_librero')
// Un librero recomienda cada libro una sola vez.
@Unique('recomendaciones_librero_librero_id_libro_id_key', [
  'libreroId',
  'libroId',
])
@Index('idx_recomendaciones_libro', ['libroId'])
export class RecomendacionLibrero {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'librero_id', type: 'uuid' })
  libreroId: string;

  @ManyToOne(() => Librero, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'librero_id',
    foreignKeyConstraintName: 'recomendaciones_librero_librero_id_fkey',
  })
  librero: Librero;

  @Column({ name: 'libro_id', type: 'uuid' })
  libroId: string;

  @ManyToOne(() => Libro, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'libro_id',
    foreignKeyConstraintName: 'recomendaciones_librero_libro_id_fkey',
  })
  libro: Libro;

  @Column({ type: 'text' })
  nota: string;

  /** true: aparece en "Recomendados de nuestros libreros" del Home. */
  @Column({ default: false })
  destacada: boolean;

  @Column({ type: 'int', default: 0 })
  orden: number;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;
}

@Entity('colecciones')
@Index('idx_colecciones_librero', ['libreroId', 'publicadaEn'])
export class Coleccion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'librero_id', type: 'uuid' })
  libreroId: string;

  @ManyToOne(() => Librero, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'librero_id',
    foreignKeyConstraintName: 'colecciones_librero_id_fkey',
  })
  librero?: Librero;

  @Column({ type: 'varchar', length: 150 })
  titulo: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string | null;

  @Column({
    name: 'publicada_en',
    type: 'date',
    default: () => 'CURRENT_DATE',
  })
  publicadaEn: string;

  @Column('uuid', { array: true, default: () => "'{}'" })
  libros: string[];
}
