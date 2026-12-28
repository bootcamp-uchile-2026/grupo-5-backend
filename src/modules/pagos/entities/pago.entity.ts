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
import { Pedido } from '../../pedidos/entities/pedido.entity';

export enum EstadoPago {
  APROBADO = 'APROBADO',
  RECHAZADO = 'RECHAZADO',
}

export enum MetodoPago {
  TARJETA_CREDITO = 'TARJETA_CREDITO',
  TARJETA_DEBITO = 'TARJETA_DEBITO',
}

/** Cada intento de pago de un pedido. Nunca se guarda el número completo ni el CVV. */
@Entity('pagos')
@Check('pagos_monto_check', 'monto >= 0')
@Check('pagos_metodo_check', `metodo IN ('TARJETA_CREDITO', 'TARJETA_DEBITO')`)
@Check('pagos_estado_check', `estado IN ('APROBADO', 'RECHAZADO')`)
@Index('idx_pagos_pedido', ['pedidoId'])
// Un pedido tiene a lo más un pago aprobado.
@Index('uq_pagos_aprobado_por_pedido', ['pedidoId'], {
  unique: true,
  where: `estado = 'APROBADO'`,
})
export class Pago {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'pedido_id', type: 'uuid' })
  pedidoId: string;

  @ManyToOne(() => Pedido, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'pedido_id',
    foreignKeyConstraintName: 'pagos_pedido_id_fkey',
  })
  pedido?: Pedido;

  @Column({ type: 'int' })
  monto: number;

  @Column({ type: 'varchar', length: 20 })
  metodo: MetodoPago;

  @Column({ type: 'varchar', length: 20 })
  estado: EstadoPago;

  @Column({ type: 'char', length: 4 })
  ultimos4: string;

  @Column({
    name: 'codigo_autorizacion',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  codigoAutorizacion: string | null;

  @Column({
    name: 'motivo_rechazo',
    type: 'varchar',
    length: 40,
    nullable: true,
  })
  motivoRechazo: string | null;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;
}
