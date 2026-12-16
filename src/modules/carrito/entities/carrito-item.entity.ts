import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { Libro } from '../../libros/entities/libro.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';

/** Cada usuario tiene un único carrito: sus filas en esta tabla. */
@Entity('carrito_items')
@Check('carrito_items_cantidad_check', 'cantidad >= 1 AND cantidad <= 10')
export class CarritoItem {
  @PrimaryColumn({ name: 'usuario_id', type: 'uuid' })
  usuarioId: string;

  @PrimaryColumn({ name: 'libro_id', type: 'uuid' })
  libroId: string;

  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'usuario_id',
    foreignKeyConstraintName: 'carrito_items_usuario_id_fkey',
  })
  usuario?: Usuario;

  @ManyToOne(() => Libro, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'libro_id',
    foreignKeyConstraintName: 'carrito_items_libro_id_fkey',
  })
  libro: Libro;

  @Column({ type: 'int' })
  cantidad: number;

  @CreateDateColumn({ name: 'agregado_en', type: 'timestamptz' })
  agregadoEn: Date;
}
