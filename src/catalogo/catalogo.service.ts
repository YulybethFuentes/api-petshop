import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { Categoria, Marca, Producto } from './entities';
import { ActualizarProductoDto, CrearProductoDto } from './dto/producto.dto';

@Injectable()
export class CatalogoService {
  constructor(
    @InjectRepository(Producto) private productos: Repository<Producto>,
    @InjectRepository(Categoria) private categorias: Repository<Categoria>,
    @InjectRepository(Marca) private marcas: Repository<Marca>,
  ) {}

  listarCategorias() {
    return this.categorias.find({ order: { nombre: 'ASC' } });
  }

  listarMarcas() {
    return this.marcas.find({ order: { nombre: 'ASC' } });
  }

  listarProductos(categoria?: number, buscar?: string) {
    return this.productos.find({
      where: {
        activo: true,
        ...(categoria && { categoria: { id: categoria } }),
        ...(buscar && { nombre: ILike(`%${buscar}%`) }),
      },
      order: { id: 'ASC' },
    });
  }

  async detalle(id: number) {
    const p = await this.productos.findOne({ where: { id, activo: true } });
    if (!p) throw new NotFoundException('Producto no encontrado');
    return p;
  }

  async crear(dto: CrearProductoDto) {
    const { categoriaId, marcaId, ...resto } = dto;
    const p = this.productos.create({
      ...resto,
      categoria: { id: categoriaId } as Categoria,
      marca: marcaId ? ({ id: marcaId } as Marca) : null,
    });
    const guardado = await this.productos.save(p);
    return this.detalle(guardado.id);
  }

  async actualizar(id: number, dto: ActualizarProductoDto) {
    await this.detalle(id);
    const { categoriaId, marcaId, ...resto } = dto;
    await this.productos.save({
      id,
      ...resto,
      ...(categoriaId && { categoria: { id: categoriaId } }),
      ...(marcaId && { marca: { id: marcaId } }),
    });
    return this.detalle(id);
  }

  // Borrado lógico: el producto deja de mostrarse pero se conserva en los pedidos
  async eliminar(id: number) {
    await this.detalle(id);
    await this.productos.update(id, { activo: false });
    return { mensaje: 'Producto eliminado' };
  }
}
