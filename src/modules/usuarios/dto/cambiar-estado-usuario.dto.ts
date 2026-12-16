import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class CambiarEstadoUsuarioDto {
  @ApiProperty({
    example: false,
    description:
      'false deshabilita la cuenta (no puede iniciar sesión y se cierran sus sesiones); true la vuelve a habilitar',
  })
  @IsBoolean()
  activo: boolean;
}
