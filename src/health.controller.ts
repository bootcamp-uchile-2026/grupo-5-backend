import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { DataSource } from 'typeorm';
import { BaseDeDatosNoDisponibleException } from './common/exceptions/app.exceptions';
import { VERSION_APP } from './config/version';
import { Public } from './modules/auth/decorators/public.decorator';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly dataSource: DataSource) {}

  @Public()
  @Get()
  @ApiOperation({
    summary: 'Estado de la API, versión desplegada y conexión a PostgreSQL',
    description:
      'Responde 503 BASE_DE_DATOS_NO_DISPONIBLE si PostgreSQL no contesta, para que el HEALTHCHECK de Docker marque el contenedor como no sano.',
  })
  async check(): Promise<{
    status: string;
    version: string;
    db: string;
    timestamp: string;
  }> {
    try {
      await this.dataSource.query('SELECT 1');
    } catch {
      throw new BaseDeDatosNoDisponibleException();
    }
    return {
      status: 'ok',
      version: VERSION_APP,
      db: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}
