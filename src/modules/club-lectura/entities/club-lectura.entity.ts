import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Libro } from '../../libros/entities/libro.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';

@Entity('clubes_lectura')
@Check('clubes_lectura_check', 'fecha_fin IS NULL OR fecha_fin >= fecha_inicio')
export class ClubLectura {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'libro_id', type: 'uuid' })
  libroId: string;

  @ManyToOne(() => Libro)
  @JoinColumn({
    name: 'libro_id',
    foreignKeyConstraintName: 'clubes_lectura_libro_id_fkey',
  })
  libro: Libro;

  @Column({ name: 'creador_id', type: 'uuid', nullable: true })
  creadorId: string | null;

  @ManyToOne(() => Usuario, { onDelete: 'SET NULL' })
  @JoinColumn({
    name: 'creador_id',
    foreignKeyConstraintName: 'clubes_lectura_creador_id_fkey',
  })
  creador?: Usuario | null;

  @Column({ type: 'varchar', length: 150 })
  titulo: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string | null;

  @Column({ name: 'fecha_inicio', type: 'date' })
  fechaInicio: string;

  @Column({ name: 'fecha_fin', type: 'date', nullable: true })
  fechaFin: string | null;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;
}

/** Participante de un club y su progreso de lectura. */
@Entity('club_participantes')
@Check('club_participantes_pagina_actual_check', 'pagina_actual >= 0')
@Check(
  'club_participantes_porcentaje_check',
  'porcentaje >= 0 AND porcentaje <= 100',
)
export class ClubParticipante {
  @PrimaryColumn({ name: 'club_id', type: 'uuid' })
  clubId: string;

  @ManyToOne(() => ClubLectura, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'club_id',
    foreignKeyConstraintName: 'club_participantes_club_id_fkey',
  })
  club?: ClubLectura;

  @PrimaryColumn({ name: 'usuario_id', type: 'uuid' })
  usuarioId: string;

  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'usuario_id',
    foreignKeyConstraintName: 'club_participantes_usuario_id_fkey',
  })
  usuario: Usuario;

  @Column({ name: 'pagina_actual', type: 'int', default: 0 })
  paginaActual: number;

  /** 0 a 100 */
  @Column({ type: 'int', default: 0 })
  porcentaje: number;

  @CreateDateColumn({ name: 'unido_en', type: 'timestamptz' })
  unidoEn: Date;

  @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
  actualizadoEn: Date;
}

@Entity('club_hilos')
@Index('idx_club_hilos_club', ['clubLecturaId', 'fechaCreacion'])
export class HiloDiscusion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'club_id', type: 'uuid' })
  clubLecturaId: string;

  @ManyToOne(() => ClubLectura, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'club_id',
    foreignKeyConstraintName: 'club_hilos_club_id_fkey',
  })
  club?: ClubLectura;

  @Column({ name: 'usuario_id', type: 'uuid' })
  usuarioId: string;

  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'usuario_id',
    foreignKeyConstraintName: 'club_hilos_usuario_id_fkey',
  })
  usuario: Usuario;

  @Column({ type: 'varchar', length: 150 })
  titulo: string;

  @Column({ type: 'text' })
  contenido: string;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  fechaCreacion: Date;
}

@Entity('club_comentarios')
@Index('idx_club_comentarios_hilo', ['hiloId', 'fechaCreacion'])
export class ComentarioHilo {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'hilo_id', type: 'uuid' })
  hiloId: string;

  @ManyToOne(() => HiloDiscusion, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'hilo_id',
    foreignKeyConstraintName: 'club_comentarios_hilo_id_fkey',
  })
  hilo?: HiloDiscusion;

  @Column({ name: 'usuario_id', type: 'uuid' })
  usuarioId: string;

  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'usuario_id',
    foreignKeyConstraintName: 'club_comentarios_usuario_id_fkey',
  })
  usuario: Usuario;

  @Column({ type: 'text' })
  contenido: string;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  fechaCreacion: Date;
}
