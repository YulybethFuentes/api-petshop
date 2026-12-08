import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CambiarEstadoDto, CrearDireccionDto, CrearPedidoDto } from './dto/pedido.dto';
import { PedidosService } from './pedidos.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class PedidosController {
  constructor(private pedidos: PedidosService) {}

  // ----- Direcciones -----
  @Get('direcciones')
  direcciones(@Req() req: any) { return this.pedidos.listarDirecciones(req.user.sub); }

  @Post('direcciones')
  crearDireccion(@Req() req: any, @Body() dto: CrearDireccionDto) {
    return this.pedidos.crearDireccion(req.user.sub, dto);
  }

  // ----- Pedidos -----
  @Post('pedidos')
  crear(@Req() req: any, @Body() dto: CrearPedidoDto) { return this.pedidos.crear(req.user.sub, dto); }

  @Get('pedidos')
  mios(@Req() req: any) { return this.pedidos.misPedidos(req.user.sub); }

  @Roles('admin')
  @Get('pedidos/admin/todos')
  todos() { return this.pedidos.todos(); }

  @Get('pedidos/:id')
  detalle(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    return this.pedidos.detalle(id, req.user.sub, req.user.rol);
  }

  @Roles('admin')
  @Patch('pedidos/:id/estado')
  estado(@Param('id', ParseIntPipe) id: number, @Body() dto: CambiarEstadoDto) {
    return this.pedidos.cambiarEstado(id, dto);
  }
}
