import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CatalogoModule } from '../catalogo/catalogo.module';
import { Carrito, CarritoItem } from './carrito.entity';
import { CarritoController } from './carrito.controller';
import { CarritoService } from './carrito.service';

@Module({
  imports: [TypeOrmModule.forFeature([Carrito, CarritoItem]), CatalogoModule],
  controllers: [CarritoController],
  providers: [CarritoService],
  exports: [TypeOrmModule],
})
export class CarritoModule {}
