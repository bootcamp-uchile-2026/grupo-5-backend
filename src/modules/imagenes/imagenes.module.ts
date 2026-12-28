import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MulterModule } from '@nestjs/platform-express';
import { TypeOrmModule } from '@nestjs/typeorm';
import { memoryStorage } from 'multer';
import { tamanoMaximo } from './almacenamiento';
import { LibrosModule } from '../libros/libros.module';
import { Imagen } from './entities/imagen.entity';
import {
  ImagenesController,
  LibrosImagenesController,
} from './imagenes.controller';
import { ImagenesService } from './imagenes.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Imagen]),
    LibrosModule,
    // El archivo queda en memoria para validarlo antes de escribirlo en disco.
    // El límite se lee con ConfigService, después de cargar el .env.
    MulterModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        storage: memoryStorage(),
        limits: { fileSize: tamanoMaximo(config), files: 1 },
      }),
    }),
  ],
  controllers: [ImagenesController, LibrosImagenesController],
  providers: [ImagenesService],
})
export class ImagenesModule {}
