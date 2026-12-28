import {
  Check,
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

export enum UsoImagen {
  PORTADA = 'PORTADA',
  GALERIA = 'GALERIA',
  GENERAL = 'GENERAL',
}

/** Metadatos de una imagen subida. El archivo vive en UPLOADS_DIR. */
@Entity('imagenes')
@Unique('imagenes_archivo_key', ['archivo'])
@Check(
  'imagenes_mime_check',
  `mime IN ('image/jpeg', 'image/png', 'image/webp')`,
)
@Check('imagenes_tamano_check', 'tamano > 0')
@Check('imagenes_uso_check', `uso IN ('PORTADA', 'GALERIA', 'GENERAL')`)
@Index('idx_imagenes_libro', ['libroId'])
export class Imagen {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Nombre con que se guardó en disco (uuid + extensión). */
  @Column({ type: 'varchar', length: 80 })
  archivo: string;

  @Column({ name: 'nombre_original', type: 'varchar', length: 255 })
  nombreOriginal: string;

  @Column({ type: 'varchar', length: 40 })
  mime: string;

  /** Bytes. */
  @Column({ type: 'int' })
  tamano: number;

  @Column({ type: 'text' })
  url: string;

  @Column({ type: 'varchar', length: 20, default: UsoImagen.GENERAL })
  uso: UsoImagen;

  @Column({ name: 'libro_id', type: 'uuid', nullable: true })
  libroId: string | null;

  @ManyToOne(() => Libro, { onDelete: 'SET NULL' })
  @JoinColumn({
    name: 'libro_id',
    foreignKeyConstraintName: 'imagenes_libro_id_fkey',
  })
  libro?: Libro | null;

  @Column({ name: 'subido_por', type: 'uuid', nullable: true })
  subidoPor: string | null;

  @ManyToOne(() => Usuario, { onDelete: 'SET NULL' })
  @JoinColumn({
    name: 'subido_por',
    foreignKeyConstraintName: 'imagenes_subido_por_fkey',
  })
  autor?: Usuario | null;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;
}
