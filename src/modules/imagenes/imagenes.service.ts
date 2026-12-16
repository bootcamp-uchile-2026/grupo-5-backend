import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DataSource, EntityManager, Not, Repository } from 'typeorm';
import {
  ImagenNoEncontradaException,
  ImagenRequeridaException,
  TipoImagenNoPermitidoException,
} from '../../common/exceptions/app.exceptions';
import { Libro } from '../libros/entities/libro.entity';
import {
  FORMATOS,
  RUTA_PUBLICA_IMAGENES,
  directorioImagenes,
} from './almacenamiento';
import { Imagen, UsoImagen } from './entities/imagen.entity';

interface OpcionesGuardar {
  uso: UsoImagen;
  libroId?: string | null;
  usuarioId: string;
}

/**
 * Lo que se hace con la imagen recién registrada, en la misma transacción.
 * Devuelve las imágenes que reemplazó, cuyos archivos se borran al confirmar.
 */
type DespuesDeGuardar = (tx: EntityManager, nueva: Imagen) => Promise<Imagen[]>;

/**
 * Gestión de imágenes: valida el archivo, lo guarda en disco (UPLOADS_DIR),
 * registra sus metadatos en la tabla imagenes y lo deja disponible en el
 * servidor de archivos estáticos.
 *
 * La URL se guarda relativa (/uploads/<archivo>): no depende del dominio ni del
 * protocolo del servidor. Web y Mobile la combinan con la URL base de la API;
 * las portadas externas (Open Library) siguen siendo URL completas.
 */
@Injectable()
export class ImagenesService {
  private readonly logger = new Logger(ImagenesService.name);
  private readonly directorio: string;

  constructor(
    @InjectRepository(Imagen) private readonly repo: Repository<Imagen>,
    private readonly dataSource: DataSource,
    config: ConfigService,
  ) {
    this.directorio = directorioImagenes(config);
  }

  /** Sube una imagen suelta (uso GENERAL, o asociada a un libro). */
  guardar(
    archivo: Express.Multer.File | undefined,
    opciones: OpcionesGuardar,
  ): Promise<Imagen> {
    return this.registrar(archivo, opciones);
  }

  async obtener(id: string): Promise<Imagen> {
    const imagen = await this.repo.findOneBy({ id });
    if (!imagen) throw new ImagenNoEncontradaException(id);
    return imagen;
  }

  listarPorLibro(libroId: string): Promise<Imagen[]> {
    return this.repo.find({ where: { libroId }, order: { creadoEn: 'ASC' } });
  }

  /**
   * Sube la portada de un libro y la deja como su portadaUrl. La portada
   * anterior (su registro y su archivo) se elimina: no quedan archivos huérfanos.
   */
  subirPortada(
    libro: Libro,
    archivo: Express.Multer.File | undefined,
    usuarioId: string,
  ): Promise<Imagen> {
    return this.registrar(
      archivo,
      { uso: UsoImagen.PORTADA, libroId: libro.id, usuarioId },
      async (tx, nueva) => {
        const anteriores = await tx.find(Imagen, {
          where: {
            libroId: libro.id,
            uso: UsoImagen.PORTADA,
            id: Not(nueva.id),
          },
        });
        if (anteriores.length)
          await tx.delete(
            Imagen,
            anteriores.map((a) => a.id),
          );
        await tx.update(Libro, libro.id, { portadaUrl: nueva.url });
        return anteriores;
      },
    );
  }

  /** Agrega una imagen a la galería de la ficha del libro. */
  agregarAGaleria(
    libro: Libro,
    archivo: Express.Multer.File | undefined,
    usuarioId: string,
  ): Promise<Imagen> {
    return this.registrar(
      archivo,
      { uso: UsoImagen.GALERIA, libroId: libro.id, usuarioId },
      async (tx, nueva) => {
        await tx.query(
          'UPDATE libros SET galeria = array_append(galeria, $1) WHERE id = $2',
          [nueva.url, libro.id],
        );
        return [];
      },
    );
  }

  /**
   * Elimina la imagen: el archivo, su registro y, si un libro la usaba como
   * portada o en su galería, también esa referencia.
   */
  async eliminar(id: string): Promise<void> {
    const imagen = await this.obtener(id);
    await this.dataSource.transaction(async (tx) => {
      await tx.query(
        'UPDATE libros SET galeria = array_remove(galeria, $1) WHERE $1 = ANY (galeria)',
        [imagen.url],
      );
      await tx.query(
        'UPDATE libros SET portada_url = NULL WHERE portada_url = $1',
        [imagen.url],
      );
      await tx.delete(Imagen, { id });
    });
    await this.borrarArchivo(imagen.archivo);
  }

  /**
   * Valida el archivo, lo escribe en disco y lo registra junto con lo que haga
   * `despues`, todo en una transacción. Si algo falla se borra el archivo nuevo;
   * si todo sale bien, se borran los archivos de las imágenes reemplazadas.
   */
  private async registrar(
    archivo: Express.Multer.File | undefined,
    opciones: OpcionesGuardar,
    despues?: DespuesDeGuardar,
  ): Promise<Imagen> {
    if (!archivo?.buffer?.length) throw new ImagenRequeridaException();
    const formato = FORMATOS[archivo.mimetype];
    // El tipo declarado por el cliente no basta: se revisan los primeros bytes.
    if (!formato || !formato.esValido(archivo.buffer)) {
      throw new TipoImagenNoPermitidoException(archivo.mimetype);
    }

    const nombre = `${randomUUID()}.${formato.extension}`;
    await writeFile(join(this.directorio, nombre), archivo.buffer);
    let reemplazadas: Imagen[] = [];
    let imagen: Imagen;
    try {
      imagen = await this.dataSource.transaction(async (tx) => {
        const nueva = await tx.save(
          tx.create(Imagen, {
            archivo: nombre,
            nombreOriginal: archivo.originalname.slice(0, 255),
            mime: archivo.mimetype,
            tamano: archivo.size,
            url: `${RUTA_PUBLICA_IMAGENES}/${nombre}`,
            uso: opciones.uso,
            libroId: opciones.libroId ?? null,
            subidoPor: opciones.usuarioId,
          }),
        );
        reemplazadas = despues ? await despues(tx, nueva) : [];
        return nueva;
      });
    } catch (error) {
      await this.borrarArchivo(nombre);
      throw error;
    }
    await Promise.all(reemplazadas.map((r) => this.borrarArchivo(r.archivo)));
    return imagen;
  }

  private async borrarArchivo(nombre: string): Promise<void> {
    await unlink(join(this.directorio, nombre)).catch((error: Error) =>
      this.logger.warn(`No se pudo borrar ${nombre}: ${error.message}`),
    );
  }
}
