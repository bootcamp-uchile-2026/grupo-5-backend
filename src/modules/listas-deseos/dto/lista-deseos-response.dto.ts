import { ApiProperty } from '@nestjs/swagger';
import { LibroResumenDto } from '../../libros/dto/libro-response.dto';
import { ListaDeseos } from '../entities/lista-deseos.entity';

export class ListaDeseosResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({
    type: [String],
    description: 'Ids de los libros, para pintar el botón corazón',
  })
  libros: string[];

  @ApiProperty({
    type: [LibroResumenDto],
    description: 'Libros de la lista, del más reciente al más antiguo',
  })
  items: LibroResumenDto[];

  @ApiProperty()
  fechaCreacion: Date;

  static desde(
    lista: ListaDeseos,
    resumenes: Map<string, LibroResumenDto>,
  ): ListaDeseosResponseDto {
    const ids = [...(lista.libros ?? [])]
      .sort((a, b) => b.agregadoEn.getTime() - a.agregadoEn.getTime())
      .map((l) => l.libroId);
    return {
      id: lista.id,
      libros: ids,
      items: ids.flatMap((id) => {
        const libro = resumenes.get(id);
        return libro ? [libro] : [];
      }),
      fechaCreacion: lista.creadoEn,
    };
  }
}
