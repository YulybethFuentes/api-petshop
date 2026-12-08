import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CarritoService } from './carrito.service';
import { AgregarItemDto, CambiarCantidadDto } from './dto/carrito.dto';

@UseGuards(JwtAuthGuard)
@Controller('carrito')
export class CarritoController {
  constructor(private carrito: CarritoService) {}

  @Get() ver(@Req() req: any) { return this.carrito.ver(req.user.sub); }

  @Post('items')
  agregar(@Req() req: any, @Body() dto: AgregarItemDto) {
    return this.carrito.agregar(req.user.sub, dto.productoId, dto.cantidad);
  }

  @Patch('items/:productoId')
  cambiar(@Req() req: any, @Param('productoId', ParseIntPipe) productoId: number, @Body() dto: CambiarCantidadDto) {
    return this.carrito.cambiarCantidad(req.user.sub, productoId, dto.cantidad);
  }

  @Delete('items/:productoId')
  quitar(@Req() req: any, @Param('productoId', ParseIntPipe) productoId: number) {
    return this.carrito.quitar(req.user.sub, productoId);
  }

  @Delete() vaciar(@Req() req: any) { return this.carrito.vaciar(req.user.sub); }
}
