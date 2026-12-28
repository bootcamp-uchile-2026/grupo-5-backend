import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LibrosService } from '../libros/libros.service';
import { ListaDeseosResponseDto } from './dto/lista-deseos-response.dto';
import { ListaDeseos, ListaDeseosLibro } from './entities/lista-deseos.entity';

/**
 * Lista de deseos del usuario (botón corazón). Cada cuenta tiene una sola, que
 * se crea la primera vez que se consulta o se le agrega un libro.
 */
@Injectable()
export class ListasDeseosService {
  constructor(
    @InjectRepository(ListaDeseos)
    private readonly repo: Repository<ListaDeseos>,
    @InjectRepository(ListaDeseosLibro)
    private readonly items: Repository<ListaDeseosLibro>,
    private readonly libros: LibrosService,
  ) {}

  async obtener(usuarioId: string): Promise<ListaDeseosResponseDto> {
    return this.respuesta(await this.idLista(usuarioId));
  }

  async agregar(
    usuarioId: string,
    libroId: string,
  ): Promise<ListaDeseosResponseDto> {
    await this.libros.obtener(libroId);
    const listaId = await this.idLista(usuarioId);
    await this.items
      .createQueryBuilder()
      .insert()
      .values({ listaId, libroId })
      .orIgnore()
      .execute();
    return this.respuesta(listaId);
  }

  async quitar(
    usuarioId: string,
    libroId: string,
  ): Promise<ListaDeseosResponseDto> {
    const listaId = await this.idLista(usuarioId);
    await this.items.delete({ listaId, libroId });
    return this.respuesta(listaId);
  }

  private async idLista(usuarioId: string): Promise<string> {
    await this.repo
      .createQueryBuilder()
      .insert()
      .values({ usuarioId, nombre: 'Favoritos', esFavoritos: true })
      .orIgnore()
      .execute();
    const lista = await this.repo.findOneByOrFail({
      usuarioId,
      esFavoritos: true,
    });
    return lista.id;
  }

  private async respuesta(id: string): Promise<ListaDeseosResponseDto> {
    const lista = await this.repo.findOneOrFail({
      where: { id },
      relations: { libros: true },
    });
    const resumenes = await this.libros.resumenes(
      lista.libros.map((l) => l.libroId),
    );
    return ListaDeseosResponseDto.desde(lista, resumenes);
  }
}
