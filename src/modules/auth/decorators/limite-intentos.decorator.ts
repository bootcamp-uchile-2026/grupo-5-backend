import { applyDecorators, UseGuards } from '@nestjs/common';
import { ApiTooManyRequestsResponse } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { ErrorResponseDto } from '../../../common/dto/error-response.dto';
import { ejemploError } from '../../../common/dto/api-errores.decorator';

/**
 * Limita los intentos por IP en las rutas expuestas a fuerza bruta (login,
 * registro, recuperación de contraseña...): THROTTLE_AUTH_LIMITE peticiones por
 * minuto (10 por defecto). Al superarlo responde 429 DEMASIADAS_SOLICITUDES.
 */
export const LimiteIntentos = () =>
  applyDecorators(
    UseGuards(ThrottlerGuard),
    ApiTooManyRequestsResponse({
      description:
        'Demasiados intentos desde la misma IP (DEMASIADAS_SOLICITUDES)',
      type: ErrorResponseDto,
      example: ejemploError(
        429,
        'Demasiados intentos. Espera un minuto antes de volver a intentarlo (DEMASIADAS_SOLICITUDES)',
      ),
    }),
  );
