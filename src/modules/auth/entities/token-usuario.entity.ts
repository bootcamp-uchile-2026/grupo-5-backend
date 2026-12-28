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
import { Usuario } from '../../usuarios/entities/usuario.entity';

export enum TipoTokenUsuario {
  VERIFICACION_EMAIL = 'VERIFICACION_EMAIL',
  RECUPERACION_PASSWORD = 'RECUPERACION_PASSWORD',
}

/** Token de un solo uso enviado por correo. Solo se guarda su SHA-256. */
@Entity('tokens_usuario')
@Unique('tokens_usuario_token_hash_key', ['tokenHash'])
@Check(
  'tokens_usuario_tipo_check',
  `tipo IN ('VERIFICACION_EMAIL', 'RECUPERACION_PASSWORD')`,
)
@Index('idx_tokens_usuario', ['usuarioId', 'tipo'])
export class TokenUsuario {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'usuario_id', type: 'uuid' })
  usuarioId: string;

  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'usuario_id',
    foreignKeyConstraintName: 'tokens_usuario_usuario_id_fkey',
  })
  usuario?: Usuario;

  @Column({ type: 'varchar', length: 30 })
  tipo: TipoTokenUsuario;

  @Column({ name: 'token_hash', type: 'char', length: 64 })
  tokenHash: string;

  @Column({ name: 'expira_en', type: 'timestamptz' })
  expiraEn: Date;

  @Column({ name: 'usado_en', type: 'timestamptz', nullable: true })
  usadoEn: Date | null;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;
}
