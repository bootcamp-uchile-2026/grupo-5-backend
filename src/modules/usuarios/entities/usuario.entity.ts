import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

export enum Rol {
  CLIENTE = 'CLIENTE',
  LIBRERO = 'LIBRERO',
  ADMIN = 'ADMIN',
}

/** Cómo se creó la cuenta: con email y contraseña o con un proveedor externo. */
export enum ProveedorAuth {
  LOCAL = 'LOCAL',
  GOOGLE = 'GOOGLE',
  FACEBOOK = 'FACEBOOK',
}

/**
 * Las restricciones, índices y llaves usan los mismos nombres que crearon las
 * migraciones: así migration:generate no propone cambios.
 */
@Entity('usuarios')
@Unique('usuarios_email_key', ['email'])
@Check('usuarios_rol_check', `rol IN ('CLIENTE', 'LIBRERO', 'ADMIN')`)
@Check(
  'usuarios_proveedor_auth_check',
  `proveedor_auth IN ('LOCAL', 'GOOGLE', 'FACEBOOK')`,
)
@Index('uq_usuarios_proveedor', ['proveedorAuth', 'proveedorId'], {
  unique: true,
  where: 'proveedor_id IS NOT NULL',
})
export class Usuario {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 80 })
  nombre: string;

  @Column({ type: 'varchar', length: 80, nullable: true })
  apellido: string | null;

  @Column({ type: 'varchar', length: 254 })
  email: string;

  /** null en cuentas creadas con Google/Facebook que nunca definieron contraseña. */
  @Column({
    name: 'password_hash',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  passwordHash: string | null;

  @Column({ type: 'varchar', length: 20, default: Rol.CLIENTE })
  rol: Rol;

  @Column('text', {
    name: 'generos_favoritos',
    array: true,
    default: [],
  })
  generosFavoritos: string[];

  @Column({ name: 'avatar_url', type: 'text', nullable: true })
  avatarUrl: string | null;

  /** "Recibir novedades" del formulario de registro: suscribe al newsletter. */
  @Column({ name: 'recibir_novedades', default: false })
  recibirNovedades: boolean;

  @Column({ name: 'email_verificado', default: false })
  emailVerificado: boolean;

  @Column({
    name: 'proveedor_auth',
    type: 'varchar',
    length: 20,
    default: ProveedorAuth.LOCAL,
  })
  proveedorAuth: ProveedorAuth;

  /** Se incrementa al cerrar sesión: invalida los refresh tokens emitidos. */
  @Column({ name: 'version_sesion', type: 'int', default: 0 })
  versionSesion: number;

  /** false: cuenta deshabilitada por un ADMIN (no puede iniciar sesión). */
  @Column({ default: true })
  activo: boolean;

  /** Id del usuario en Google/Facebook (claim "sub" o id de la Graph API). */
  @Column({
    name: 'proveedor_id',
    type: 'varchar',
    length: 120,
    nullable: true,
  })
  proveedorId: string | null;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamptz' })
  creadoEn: Date;

  @UpdateDateColumn({ name: 'actualizado_en', type: 'timestamptz' })
  actualizadoEn: Date;
}
