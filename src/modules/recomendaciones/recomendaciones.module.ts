import {
  Controller,
  Get,
  Injectable,
  Module,
  Param,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiProperty,
  ApiPropertyOptional,
  ApiTags,
} from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { In, MoreThan, Repository } from 'typeorm';
import { ApiErrores } from '../../common/dto/api-errores.decorator';
import { UuidPipe } from '../../common/pipes/uuid.pipe';
import {
  CurrentUser,
  UsuarioAutenticado,
} from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { Rol } from '../usuarios/entities/usuario.entity';
import { PermisoDenegadoException } from '../../common/exceptions/app.exceptions';
import { RecomendacionLibreroResponseDto } from '../libreros/dto/librero-response.dto';
import { LibrerosModule } from '../libreros/libreros.module';
import { LibrerosService } from '../libreros/libreros.service';
import { LibroResumenDto } from '../libros/dto/libro-response.dto';
import { Libro } from '../libros/entities/libro.entity';
import { PedidosModule } from '../pedidos/pedidos.module';
import { PedidosService } from '../pedidos/pedidos.service';
import { UsuariosModule } from '../usuarios/usuarios.module';
import { UsuariosService } from '../usuarios/usuarios.service';

export class GenerarRecomendacionesQueryDto {
  @ApiPropertyOptional({
    example: 5,
    default: 10,
    description: 'Cantidad máxima de recomendaciones a devolver',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limite?: number;
}

export class RecomendacionDto {
  @ApiProperty({ format: 'uuid' })
  libroId: string;

  @ApiProperty({ example: 'Fundación' })
  titulo: string;

  @ApiProperty({ example: 'Ciencia ficción' })
  genero: string;

  @ApiProperty({
    example: 0.6,
    description:
      '0.6 por género favorito + 0.4 por historial de compras. 0 = popular (sin datos del usuario)',
  })
  score: number;

  @ApiProperty({ example: 'Coincide con tu género favorito "Ciencia ficción"' })
  motivo: string;

  @ApiProperty({
    type: LibroResumenDto,
    description: 'Datos para pintar la tarjeta',
  })
  libro: LibroResumenDto;
}

/**
 * Motor basado en reglas del Hito 1 (misma respuesta), alimentado con datos
 * reales: géneros favoritos del usuario (también contra las categorías del
 * menú) e historial de pedidos PAGADOS. Si el usuario aún no tiene datos, se
 * devuelven los más vendidos para que el Home nunca quede vacío.
 */
@Injectable()
export class RecomendacionesService {
  constructor(
    @InjectRepository(Libro) private readonly libros: Repository<Libro>,
    private readonly usuarios: UsuariosService,
    private readonly pedidos: PedidosService,
  ) {}

  async paraUsuario(
    usuarioId: string,
    limite = 10,
  ): Promise<RecomendacionDto[]> {
    const usuario = await this.usuarios.obtener(usuarioId);
    const favoritos = new Set(
      usuario.generosFavoritos.map((g) => g.toLowerCase()),
    );

    const compradosIds = await this.pedidos.librosComprados(usuarioId);
    const comprados = compradosIds.length
      ? await this.libros.findBy({ id: In(compradosIds) })
      : [];
    const generosComprados = new Set(
      comprados.map((l) => l.genero.toLowerCase()),
    );

    // PostgreSQL filtra, puntúa, ordena y limita: no se trae el catálogo
    // completo para quedarse con unos pocos libros. 0.6 si el género (o una
    // categoría) es favorito; 0.4 si ya compró libros de ese género.
    const score = `(CASE WHEN LOWER(l.genero) = ANY(:favoritos)
        OR EXISTS (SELECT 1 FROM unnest(l.categorias) c WHERE LOWER(c) = ANY(:favoritos))
        THEN 0.6 ELSE 0 END)
      + (CASE WHEN LOWER(l.genero) = ANY(:comprados) THEN 0.4 ELSE 0 END)`;
    const consulta = this.libros
      .createQueryBuilder('l')
      .addSelect(score, 'score')
      .where('l.activo = true AND l.stock > 0')
      .andWhere(`${score} > 0`)
      .setParameters({
        favoritos: [...favoritos],
        comprados: [...generosComprados],
      })
      .orderBy(score, 'DESC')
      .addOrderBy('l.ventas', 'DESC')
      .addOrderBy('l.titulo', 'ASC')
      .limit(limite);
    if (compradosIds.length)
      consulta.andWhere('NOT (l.id = ANY(:compradosIds))', { compradosIds });
    const { entities, raw } = await consulta.getRawAndEntities<{
      score: string;
    }>();

    // Los motivos se arman solo para los libros elegidos.
    const recomendaciones = entities.map((libro, i) => {
      const motivos: string[] = [];
      const favorito = [libro.genero, ...(libro.categorias ?? [])].find((g) =>
        favoritos.has(g.toLowerCase()),
      );
      if (favorito)
        motivos.push(`Coincide con tu género favorito "${favorito}"`);
      if (generosComprados.has(libro.genero.toLowerCase()))
        motivos.push(`Ya compraste libros de "${libro.genero}"`);
      return {
        libro,
        score: Math.round(Number(raw[i].score) * 10) / 10,
        motivo: motivos.join(' · '),
      };
    });

    if (recomendaciones.length) {
      return recomendaciones.map((r) => this.dto(r.libro, r.score, r.motivo));
    }
    // Sin gustos ni compras: lo más vendido que aún no compró.
    const populares = await this.libros.find({
      where: { activo: true, stock: MoreThan(0) },
      order: { ventas: 'DESC', titulo: 'ASC' },
      take: limite + compradosIds.length,
    });
    return populares
      .filter((l) => !compradosIds.includes(l.id))
      .slice(0, limite)
      .map((l) => this.dto(l, 0, 'Entre los más vendidos de LeeConNos'));
  }

  private dto(libro: Libro, score: number, motivo: string): RecomendacionDto {
    return {
      libroId: libro.id,
      titulo: libro.titulo,
      genero: libro.genero,
      score,
      motivo,
      libro: LibroResumenDto.desde(libro),
    };
  }
}

@ApiTags('recomendaciones')
@Controller('recomendaciones')
export class RecomendacionesController {
  constructor(
    private readonly recomendaciones: RecomendacionesService,
    private readonly libreros: LibrerosService,
  ) {}

  @Public()
  @Get('destacadas')
  @ApiOperation({
    summary: 'Recomendados de nuestros libreros (Home)',
    description:
      'Libros que los libreros marcaron como destacados, con su nota personal y el perfil del librero.',
  })
  @ApiOkResponse({ type: [RecomendacionLibreroResponseDto] })
  destacadas(
    @Query() query: GenerarRecomendacionesQueryDto,
  ): Promise<RecomendacionLibreroResponseDto[]> {
    return this.libreros.destacadas(query.limite);
  }

  @Get('para-mi')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Recomendaciones personalizadas del usuario del token',
    description:
      'Según géneros favoritos e historial de compras; sin datos, los más vendidos.',
  })
  @ApiOkResponse({ type: [RecomendacionDto] })
  @ApiErrores(401)
  paraMi(
    @CurrentUser() usuario: UsuarioAutenticado,
    @Query() query: GenerarRecomendacionesQueryDto,
  ): Promise<RecomendacionDto[]> {
    return this.recomendaciones.paraUsuario(usuario.id, query.limite);
  }

  @Get('usuario/:usuarioId')
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Recomendaciones de un usuario (ruta del Hito 2; usar GET /recomendaciones/para-mi)',
    description:
      'Revela gustos e historial de compras: solo el propio usuario o un ADMIN.',
    deprecated: true,
  })
  @ApiOkResponse({ type: [RecomendacionDto] })
  @ApiErrores(400, 401, 403, [404, 'USUARIO_NO_ENCONTRADO'])
  paraUsuario(
    @Param('usuarioId', UuidPipe) usuarioId: string,
    @Query() query: GenerarRecomendacionesQueryDto,
    @CurrentUser() actual: UsuarioAutenticado,
  ): Promise<RecomendacionDto[]> {
    if (actual.rol !== Rol.ADMIN && actual.id !== usuarioId)
      throw new PermisoDenegadoException();
    return this.recomendaciones.paraUsuario(usuarioId, query.limite);
  }
}

@Module({
  imports: [
    TypeOrmModule.forFeature([Libro]),
    UsuariosModule,
    PedidosModule,
    LibrerosModule,
  ],
  controllers: [RecomendacionesController],
  providers: [RecomendacionesService],
})
export class RecomendacionesModule {}
