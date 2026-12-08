import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CarritoModule } from '../carrito/carrito.module';
import { CatalogoModule } from '../catalogo/catalogo.module';
import { Direccion, Pago, Pedido, PedidoItem } from './pedido.entity';
import { PedidosController } from './pedidos.controller';
import { PedidosService } from './pedidos.service';

@Module({
  imports: [TypeOrmModule.forFeature([Pedido, PedidoItem, Pago, Direccion]), CarritoModule, CatalogoModule],
  controllers: [PedidosController],
  providers: [PedidosService],
})
export class PedidosModule {}
