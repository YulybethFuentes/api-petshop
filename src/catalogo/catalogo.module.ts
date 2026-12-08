import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogoController } from './catalogo.controller';
import { CatalogoService } from './catalogo.service';
import { Categoria, Marca, Producto } from './entities';

@Module({
  imports: [TypeOrmModule.forFeature([Categoria, Marca, Producto])],
  controllers: [CatalogoController],
  providers: [CatalogoService],
  exports: [TypeOrmModule],
})
export class CatalogoModule {}
