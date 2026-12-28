import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Generated,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Cupon } from '../../cupones/entities/cupon.entity';
import { MetodoEnvio } from '../../envios/dto/envio.dto';
import { Libro } from '../../libros/entities/libro.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';

export enum EstadoPedido {
  PENDIENTE_PAGO = 'PENDIENTE_PAGO',
  PAGADO = 'PAGADO',
  CANCELADO = 'CANCELADO',
}

@Entity('pedidos')
@Unique('pedidos_numero_key', ['numero'])
@Check(
  'pedidos_estado_check',
  `estado IN ('PENDIENTE_PAGO', 'PAGADO', 'CANCELADO')`,
)
@Check('pedidos_metodo_envio_check', `metodo_envio IN ('DESPACHO', 'RETIRO')`)
@Check('pedidos_subtotal_check', 'subtotal >= 0')
@Check('pedidos_costo_envio_check', 'costo_envio >= 0')
@Check(
  'pedidos_total_con_descuento_check',
  'descuento >= 0 AND descuento <= subtotal AND total = subtotal - descuento + costo_envio',
)
// Un despacho necesita dirección; un pedido es de una cuenta o de un invitado.
@Check('pedidos_check1', `metodo_envio = 'RETIRO' OR dir_calle IS NOT NULL`)
@Check(
  'pedidos_dueno_check',
  'usuario_id IS NOT NULL OR invitado_email IS NOT NULL',
)
@Index('idx_pedidos_usuario', ['usuarioId', 'creadoEn'])
// Búsqueda por LOWER(invitado_email): la crea la migración, TypeORM no la toca.
@Index('idx_pedidos_invitado', { synchronize: false })
export class Pedido {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Correlativo legible para el cliente; se expone como LCN-000123. */
  @Column({ type: 'int' })
  @Generated('increment')
  numero: number;

  /** null en las compras como invitado (se identifican por invitadoEmail). */
  @Column({ name: 'usuario_id', type: 'uuid', nullable: true })
  usuarioId: string | null;

  @ManyToOne(() => Usuario)
  @JoinColumn({
    name: 'usuario_id',
    foreignKeyConstraintName: 'pedidos_usuario_id_fkey',
  })
  usuario?: Usuario | null;

  @Column({
    name: 'invitado_email',
    type: 'varchar',
    length: 254,
    nullable: true,
  })
  invitadoEmail: string | null;

  @Column({
    name: 'invitado_nombre',
    type: 'varchar',
    length: 160,
    nullable: true,
  })
  invitadoNombre: string | null;

  @Column({
    type: 'varchar',
    length: 20,
    default: EstadoPedido.PENDIENTE_PAGO,
  })
  estado: EstadoPedido;

  @Column({ name: 'metodo_envio', type: 'varchar', length: 20 })
  metodoEnvio: MetodoEnvio;

  @Column({ type: 'int' })
  subtotal: number;

  /** Descuento del cupón (CLP). total = subtotal - descuento + costoEnvio. */
  @Column({ type: 'int', default: 0 })
  descuento: number;

  @Column({
    name: 'codigo_descuento',
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  codigoDescuento: string | null;

  @ManyToOne(() => Cupon)
  @JoinColumn({
    name: 'codigo_descuento',
    foreignKeyConstraintName: 'pedidos_codigo_descuento_fkey',
  })
  cupon?: Cupon | null;

  @Column({ name: 'costo_envio', type: 'int' })
  costoEnvio: number;

  @Column({ type: 'int' })
  total: number;

  @Column({ name: 'dias_estimados', type: 'int' })
  diasEstimados: number;

  @Column({ name: 'dir_receptor', type: 'varchar', length: 80, nullable: true })
  dirReceptor: string | null;

  @Column({ name: 'dir_calle', type: 'varchar', length: 120, nullable: true })
  dirCalle: string | null;

  @Column({ name: 'dir_comuna', type: 'varchar', length: 60, nullable: true })
  dirComuna: string | null;

  @Column({ name: 'dir_region', type: 'varchar', length: 5, nullable: true })
  dirRegion: string | null;

  @Column({ name: 'dir_telefono', type: 'varchar', length: 15, nullable: true })
  dirTelefono: string | null;

  @Column({ name: 'dir_rut', type: 'varchar', length: 12, nullable: true })
  dirRut: string | null;

  @Column({ name: 'dir_ciudad', type: 'varchar', length: 60, nullable: true })
  dirCiudad: string | null;

  @Column({
    name: 'dir_codigo_postal',
    type: 'varchar',
    length: 10,
    nullable: true,
  })
  dirCodigoPostal: string | null;

  @Column({
    name: 'codigo_seguimiento',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  codigoSeguimiento: string | null;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;

  @Column({ name: 'pagado_en', type: 'timestamptz', nullable: true })
  pagadoEn: Date | null;

  @Column({ name: 'cancelado_en', type: 'timestamptz', nullable: true })
  canceladoEn: Date | null;

  @OneToMany(() => PedidoItem, (item) => item.pedido, { cascade: ['insert'] })
  items: PedidoItem[];
}

/** Foto del libro al momento de comprar: el precio no cambia si después cambia el catálogo. */
@Entity('pedido_items')
@Check('pedido_items_cantidad_check', 'cantidad > 0')
@Check('pedido_items_precio_unitario_check', 'precio_unitario > 0')
@Check('pedido_items_check', 'subtotal = precio_unitario * cantidad')
@Index('idx_pedido_items_pedido', ['pedidoId'])
export class PedidoItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'pedido_id', type: 'uuid' })
  pedidoId: string;

  @ManyToOne(() => Pedido, (pedido) => pedido.items, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'pedido_id',
    foreignKeyConstraintName: 'pedido_items_pedido_id_fkey',
  })
  pedido: Pedido;

  @Column({ name: 'libro_id', type: 'uuid' })
  libroId: string;

  @ManyToOne(() => Libro)
  @JoinColumn({
    name: 'libro_id',
    foreignKeyConstraintName: 'pedido_items_libro_id_fkey',
  })
  libro?: Libro;

  /** Copia del título al momento de comprar. */
  @Column({ type: 'varchar', length: 200 })
  titulo: string;

  @Column({ name: 'precio_unitario', type: 'int' })
  precioUnitario: number;

  @Column({ type: 'int' })
  cantidad: number;

  @Column({ type: 'int' })
  subtotal: number;
}
