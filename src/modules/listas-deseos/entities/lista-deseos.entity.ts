import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Libro } from '../../libros/entities/libro.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';

@Entity('listas_deseos')
@Index('idx_listas_usuario', ['usuarioId'])
// Una sola lista "Favoritos" por usuario.
@Index('uq_listas_favoritos', ['usuarioId'], {
  unique: true,
  where: 'es_favoritos',
})
export class ListaDeseos {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'usuario_id', type: 'uuid' })
  usuarioId: string;

  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'usuario_id',
    foreignKeyConstraintName: 'listas_deseos_usuario_id_fkey',
  })
  usuario?: Usuario;

  @Column({ type: 'varchar', length: 80 })
  nombre: string;

  @Column({ name: 'es_para_regalo', default: false })
  esParaRegalo: boolean;

  /** La lista "Favoritos" se crea sola al marcar el primer libro. */
  @Column({ name: 'es_favoritos', default: false })
  esFavoritos: boolean;

  @OneToMany(() => ListaDeseosLibro, (l) => l.lista)
  libros: ListaDeseosLibro[];

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;
}

@Entity('lista_deseos_libros')
export class ListaDeseosLibro {
  @PrimaryColumn({ name: 'lista_id', type: 'uuid' })
  listaId: string;

  @PrimaryColumn({ name: 'libro_id', type: 'uuid' })
  libroId: string;

  @ManyToOne(() => ListaDeseos, (l) => l.libros, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'lista_id',
    foreignKeyConstraintName: 'lista_deseos_libros_lista_id_fkey',
  })
  lista: ListaDeseos;

  @ManyToOne(() => Libro, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'libro_id',
    foreignKeyConstraintName: 'lista_deseos_libros_libro_id_fkey',
  })
  libro?: Libro;

  @CreateDateColumn({ name: 'agregado_en', type: 'timestamptz' })
  agregadoEn: Date;
}
