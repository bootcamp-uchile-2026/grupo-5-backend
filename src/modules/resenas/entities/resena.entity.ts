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
  UpdateDateColumn,
} from 'typeorm';
import { Libro } from '../../libros/entities/libro.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';

/** LIBRERO si quien la escribe tiene ese rol; LECTOR en cualquier otro caso. */
export enum TipoResena {
  LECTOR = 'LECTOR',
  LIBRERO = 'LIBRERO',
}

@Entity('resenas')
// Una reseña por persona y libro.
@Unique('resenas_libro_id_usuario_id_key', ['libroId', 'usuarioId'])
@Check('resenas_calificacion_check', 'calificacion >= 1 AND calificacion <= 5')
@Check('resenas_tipo_check', `tipo IN ('LECTOR', 'LIBRERO')`)
@Index('idx_resenas_libro', ['libroId', 'creadoEn'])
export class Resena {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'libro_id', type: 'uuid' })
  libroId: string;

  @ManyToOne(() => Libro, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'libro_id',
    foreignKeyConstraintName: 'resenas_libro_id_fkey',
  })
  libro?: Libro;

  @Column({ name: 'usuario_id', type: 'uuid' })
  usuarioId: string;

  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'usuario_id',
    foreignKeyConstraintName: 'resenas_usuario_id_fkey',
  })
  usuario: Usuario;

  @Column({ type: 'varchar', length: 10, default: TipoResena.LECTOR })
  tipo: TipoResena;

  /** 1 a 5 */
  @Column({ type: 'int' })
  calificacion: number;

  @Column({ type: 'varchar', length: 120, nullable: true })
  titulo: string | null;

  @Column({ type: 'text' })
  comentario: string;

  /** true si el autor tiene un pedido PAGADO que incluye el libro. */
  @Column({ default: false })
  verificada: boolean;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;

  @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
  actualizadoEn: Date;
}
