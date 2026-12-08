import {
  Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CatalogoService } from './catalogo.service';
import { ActualizarProductoDto, CrearProductoDto } from './dto/producto.dto';

@Controller()
export class CatalogoController {
  constructor(private catalogo: CatalogoService) {}

  @Get('categorias')
  categorias() { return this.catalogo.listarCategorias(); }

  @Get('marcas')
  marcas() { return this.catalogo.listarMarcas(); }

  // GET /productos?categoria=1&buscar=samsung
  @Get('productos')
  productos(@Query('categoria') categoria?: string, @Query('buscar') buscar?: string) {
    return this.catalogo.listarProductos(categoria ? Number(categoria) : undefined, buscar);
  }

  @Get('productos/:id')
  detalle(@Param('id', ParseIntPipe) id: number) { return this.catalogo.detalle(id); }

  // ---- Solo administrador ----
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles('admin')
  @Post('productos')
  crear(@Body() dto: CrearProductoDto) { return this.catalogo.crear(dto); }

  @UseGuards(JwtAuthGuard, RolesGuard) @Roles('admin')
  @Patch('productos/:id')
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarProductoDto) {
    return this.catalogo.actualizar(id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard) @Roles('admin')
  @Delete('productos/:id')
  eliminar(@Param('id', ParseIntPipe) id: number) { return this.catalogo.eliminar(id); }
}
