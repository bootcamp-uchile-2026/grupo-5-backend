import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity';
import { Librero } from './perfil-librero.entity';

/** Pregunta del formulario "¿No sabes qué leer?" del perfil de un librero. */
@Entity('preguntas_librero')
@Check(
  'preguntas_librero_pregunta_check',
  'char_length(pregunta) >= 10 AND char_length(pregunta) <= 1000',
)
@Index('idx_preguntas_librero', ['libreroId', 'creadoEn'])
export class PreguntaLibrero {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'librero_id', type: 'uuid' })
  libreroId: string;

  @ManyToOne(() => Librero, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'librero_id',
    foreignKeyConstraintName: 'preguntas_librero_librero_id_fkey',
  })
  librero?: Librero;

  @Column({ name: 'usuario_id', type: 'uuid', nullable: true })
  usuarioId: string | null;

  @ManyToOne(() => Usuario, { onDelete: 'SET NULL' })
  @JoinColumn({
    name: 'usuario_id',
    foreignKeyConstraintName: 'preguntas_librero_usuario_id_fkey',
  })
  usuario?: Usuario | null;

  @Column({ type: 'varchar', length: 80 })
  nombre: string;

  @Column({ type: 'varchar', length: 254 })
  email: string;

  @Column({ type: 'text' })
  pregunta: string;

  @Column({ type: 'text', nullable: true })
  respuesta: string | null;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;

  @Column({ name: 'respondida_en', type: 'timestamptz', nullable: true })
  respondidaEn: Date | null;
}
