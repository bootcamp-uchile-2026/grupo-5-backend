import {
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity';
import { Librero } from './perfil-librero.entity';

/** Un lector que sigue a un librero (POST /libreros/:id/seguir). */
@Entity('librero_seguidores')
export class LibreroSeguidor {
  @PrimaryColumn({ name: 'librero_id', type: 'uuid' })
  libreroId: string;

  @ManyToOne(() => Librero, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'librero_id',
    foreignKeyConstraintName: 'librero_seguidores_librero_id_fkey',
  })
  librero?: Librero;

  @PrimaryColumn({ name: 'usuario_id', type: 'uuid' })
  usuarioId: string;

  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'usuario_id',
    foreignKeyConstraintName: 'librero_seguidores_usuario_id_fkey',
  })
  usuario?: Usuario;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;
}
