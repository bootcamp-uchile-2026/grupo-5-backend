import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  Unique,
} from 'typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity';

@Entity('suscripciones_newsletter')
@Unique('suscripciones_newsletter_token_baja_key', ['tokenBaja'])
export class SuscripcionNewsletter {
  @PrimaryColumn({ type: 'varchar', length: 254 })
  email: string;

  @Column({ name: 'usuario_id', type: 'uuid', nullable: true })
  usuarioId: string | null;

  @ManyToOne(() => Usuario, { onDelete: 'SET NULL' })
  @JoinColumn({
    name: 'usuario_id',
    foreignKeyConstraintName: 'suscripciones_newsletter_usuario_id_fkey',
  })
  usuario?: Usuario | null;

  @Column({ default: true })
  activa: boolean;

  /** Token del enlace "darse de baja" del correo; no requiere iniciar sesión. */
  @Column({
    name: 'token_baja',
    type: 'uuid',
    generated: 'uuid',
    insert: false,
    update: false,
  })
  tokenBaja: string;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;

  @Column({ name: 'baja_en', type: 'timestamptz', nullable: true })
  bajaEn: Date | null;
}
