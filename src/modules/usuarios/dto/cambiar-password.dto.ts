import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class CambiarPasswordDto {
  @ApiProperty({ example: 'tu-contraseña-actual' })
  @IsString()
  @MaxLength(72)
  passwordActual: string;

  @ApiProperty({ example: 'tu-contraseña-nueva', minLength: 8 })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  passwordNueva: string;
}
