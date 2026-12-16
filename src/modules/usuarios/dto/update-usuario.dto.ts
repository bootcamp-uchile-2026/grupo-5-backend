import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateUsuarioDto } from './create-usuario.dto';

/**
 * El email y el rol no se modifican por este endpoint. La contraseña tampoco:
 * cambiarla exige la actual (PUT /usuarios/me/password).
 */
export class UpdateUsuarioDto extends PartialType(
  OmitType(CreateUsuarioDto, ['email', 'rol', 'password'] as const),
) {}
