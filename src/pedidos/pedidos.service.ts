import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Carrito, CarritoItem } from '../carrito/carrito.entity';
import { Producto } from '../catalogo/entities';
import { CambiarEstadoDto, CrearDireccionDto, CrearPedidoDto } from './dto/pedido.dto';
import { Direccion, Pago, Pedido, PedidoItem } from './pedido.entity';

const RELACIONES = { items: true, pagos: true, usuario: true } as const;

@Injectable()
export class PedidosService {
  constructor(
    @InjectDataSource() private ds: DataSource,
    @InjectRepository(Pedido) private pedidos: Repository<Pedido>,
    @InjectRepository(Direccion) private direcciones: Repository<Direccion>,
  ) {}

  // ---------- Direcciones ----------
  listarDirecciones(usuarioId: number) {
    return this.direcciones.find({ where: { usuario: { id: usuarioId } }, order: { id: 'ASC' } });
  }

  async crearDireccion(usuarioId: number, dto: CrearDireccionDto) {
    const d = await this.direcciones.save(
      this.direcciones.create({ ...dto, usuario: { id: usuarioId } as any }),
    );
    return this.direcciones.findOneByOrFail({ id: d.id });
  }

  // ---------- Crear pedido (checkout) ----------
  async crear(usuarioId: number, dto: CrearPedidoDto) {
    if (dto.direccionId) {
      const dir = await this.direcciones.findOne({
        where: { id: dto.direccionId, usuario: { id: usuarioId } },
      });
      if (!dir) throw new BadRequestException('La dirección no existe');
    }

    const pedidoId = await this.ds.transaction(async (m) => {
      const carrito = await m.findOne(Carrito, { where: { usuario: { id: usuarioId } } });
      const items = carrito
        ? await m.find(CarritoItem, { where: { carrito: { id: carrito.id } }, order: { id: 'ASC' } })
        : [];
      if (!items.length) throw new BadRequestException('El carrito está vacío');

      let total = 0;
      const lineas: { producto: Producto; cantidad: number }[] = [];

      for (const it of items) {
        // Bloquea la fila para que dos compras no vendan el mismo stock
        const p = await m.findOne(Producto, {
          where: { id: it.producto.id },
          lock: { mode: 'pessimistic_write' },
          loadEagerRelations: false,
        });
        if (!p || !p.activo) throw new BadRequestException(`Un producto ya no está disponible`);
        if (p.stock < it.cantidad)
          throw new BadRequestException(`Stock insuficiente de ${p.nombre} (quedan ${p.stock})`);
        total += p.precio * it.cantidad;
        lineas.push({ producto: p, cantidad: it.cantidad });
      }

      const pagoInmediato = dto.metodoPago !== 'efectivo'; // pago en línea simulado
      const pedido = await m.save(
        m.create(Pedido, {
          usuario: { id: usuarioId } as any,
          direccion: dto.direccionId ? ({ id: dto.direccionId } as Direccion) : null,
          estado: pagoInmediato ? 'pagado' : 'pendiente',
          total,
        }),
      );

      for (const l of lineas) {
        await m.save(
          m.create(PedidoItem, {
            pedido: { id: pedido.id } as Pedido,
            producto: { id: l.producto.id } as Producto,
            cantidad: l.cantidad,
            precioUnitario: l.producto.precio,
          }),
        );
        await m.update(Producto, l.producto.id, { stock: l.producto.stock - l.cantidad });
      }

      await m.save(
        m.create(Pago, {
          pedido: { id: pedido.id } as Pedido,
          metodo: dto.metodoPago,
          monto: total,
          estado: pagoInmediato ? 'aprobado' : 'pendiente',
          referencia: `TS-${Date.now()}`,
        }),
      );

      await m.delete(CarritoItem, { carrito: { id: carrito!.id } });
      return pedido.id;
    });

    return this.detalle(pedidoId, usuarioId, 'cliente');
  }

  // ---------- Consultas ----------
  private limpiar(p: Pedido) {
    const { usuario, ...resto } = p;
    return { ...resto, usuarioId: usuario?.id };
  }

  async misPedidos(usuarioId: number) {
    const lista = await this.pedidos.find({
      where: { usuario: { id: usuarioId } },
      relations: RELACIONES,
      order: { id: 'DESC' },
    });
    return lista.map((p) => this.limpiar(p));
  }

  async todos() {
    const lista = await this.pedidos.find({ relations: RELACIONES, order: { id: 'DESC' } });
    return lista.map((p) => ({ ...this.limpiar(p) }));
  }

  async detalle(id: number, usuarioId: number, rol: string) {
    const p = await this.pedidos.findOne({ where: { id }, relations: RELACIONES });
    if (!p) throw new NotFoundException('Pedido no encontrado');
    if (rol !== 'admin' && p.usuario.id !== usuarioId)
      throw new ForbiddenException('Este pedido no es tuyo');
    return this.limpiar(p);
  }

  async cambiarEstado(id: number, dto: CambiarEstadoDto) {
    const p = await this.pedidos.findOne({ where: { id }, relations: { usuario: true } });
    if (!p) throw new NotFoundException('Pedido no encontrado');
    await this.pedidos.update(id, { estado: dto.estado });
    return this.detalle(id, p.usuario.id, 'admin');
  }
}
