import { Controller, Delete, Get, HttpCode, Param, Post } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ApiErrores } from '../../common/dto/api-errores.decorator';
import { UuidPipe } from '../../common/pipes/uuid.pipe';
import {
  CurrentUser,
  UsuarioAutenticado,
} from '../auth/decorators/current-user.decorator';
import { ListaDeseosResponseDto } from './dto/lista-deseos-response.dto';
import { ListasDeseosService } from './listas-deseos.service';

@ApiTags('lista de deseos')
@ApiBearerAuth()
@Controller('listas-deseos/favoritos')
export class ListasDeseosController {
  constructor(private readonly listas: ListasDeseosService) {}

  @Get()
  @ApiOperation({ summary: 'Mi lista de deseos (se crea sola)' })
  @ApiOkResponse({ type: ListaDeseosResponseDto })
  @ApiErrores(401)
  obtener(
    @CurrentUser() usuario: UsuarioAutenticado,
  ): Promise<ListaDeseosResponseDto> {
    return this.listas.obtener(usuario.id);
  }

  @Post('libros/:libroId')
  @HttpCode(200)
  @ApiOperation({ summary: 'Agregar un libro a mi lista de deseos' })
  @ApiOkResponse({ type: ListaDeseosResponseDto })
  @ApiErrores(400, 401, [404, 'LIBRO_NO_ENCONTRADO'])
  agregar(
    @Param('libroId', UuidPipe) libroId: string,
    @CurrentUser() usuario: UsuarioAutenticado,
  ): Promise<ListaDeseosResponseDto> {
    return this.listas.agregar(usuario.id, libroId);
  }

  @Delete('libros/:libroId')
  @ApiOperation({ summary: 'Quitar un libro de mi lista de deseos' })
  @ApiOkResponse({ type: ListaDeseosResponseDto })
  @ApiErrores(400, 401)
  quitar(
    @Param('libroId', UuidPipe) libroId: string,
    @CurrentUser() usuario: UsuarioAutenticado,
  ): Promise<ListaDeseosResponseDto> {
    return this.listas.quitar(usuario.id, libroId);
  }
}
