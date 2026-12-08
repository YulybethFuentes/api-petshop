import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Producto } from '../catalogo/entities';
import { Carrito, CarritoItem } from './carrito.entity';

@Injectable()
export class CarritoService {
  constructor(
    @InjectRepository(Carrito) private carritos: Repository<Carrito>,
    @InjectRepository(CarritoItem) private items: Repository<CarritoItem>,
    @InjectRepository(Producto) private productos: Repository<Producto>,
  ) {}

  private async obtenerOCrear(usuarioId: number) {
    let c = await this.carritos.findOne({ where: { usuario: { id: usuarioId } } });
    if (!c) c = await this.carritos.save(this.carritos.create({ usuario: { id: usuarioId } as any }));
    return c;
  }

  async ver(usuarioId: number) {
    const c = await this.obtenerOCrear(usuarioId);
    const items = await this.items.find({
      where: { carrito: { id: c.id } },
      order: { id: 'ASC' },
    });
    const detalle = items.map((i) => ({
      productoId: i.producto.id,
      nombre: i.producto.nombre,
      imagenUrl: i.producto.imagenUrl,
      precio: i.producto.precio,
      cantidad: i.cantidad,
      stock: i.producto.stock,
      subtotal: i.producto.precio * i.cantidad,
    }));
    return { items: detalle, total: detalle.reduce((s, i) => s + i.subtotal, 0) };
  }

  async agregar(usuarioId: number, productoId: number, cantidad: number) {
    const p = await this.productos.findOne({ where: { id: productoId, activo: true } });
    if (!p) throw new NotFoundException('Producto no encontrado');

    const c = await this.obtenerOCrear(usuarioId);
    const existente = await this.items.findOne({
      where: { carrito: { id: c.id }, producto: { id: productoId } },
    });
    const nueva = (existente?.cantidad ?? 0) + cantidad;
    if (nueva > p.stock)
      throw new BadRequestException(`Solo hay ${p.stock} unidades disponibles de ${p.nombre}`);

    if (existente) await this.items.update(existente.id, { cantidad: nueva });
    else await this.items.save({ carrito: { id: c.id }, producto: { id: productoId }, cantidad });
    return this.ver(usuarioId);
  }

  async cambiarCantidad(usuarioId: number, productoId: number, cantidad: number) {
    const c = await this.obtenerOCrear(usuarioId);
    const item = await this.items.findOne({
      where: { carrito: { id: c.id }, producto: { id: productoId } },
    });
    if (!item) throw new NotFoundException('El producto no está en el carrito');
    if (cantidad > item.producto.stock)
      throw new BadRequestException(`Solo hay ${item.producto.stock} unidades disponibles`);
    await this.items.update(item.id, { cantidad });
    return this.ver(usuarioId);
  }

  async quitar(usuarioId: number, productoId: number) {
    const c = await this.obtenerOCrear(usuarioId);
    await this.items.delete({ carrito: { id: c.id }, producto: { id: productoId } });
    return this.ver(usuarioId);
  }

  async vaciar(usuarioId: number) {
    const c = await this.obtenerOCrear(usuarioId);
    await this.items.delete({ carrito: { id: c.id } });
    return { items: [], total: 0 };
  }
}
