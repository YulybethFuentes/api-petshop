import {
  Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn,
} from 'typeorm';
import { numerico, Producto } from '../catalogo/entities';
import { Usuario } from '../usuarios/usuario.entity';

@Entity('direcciones')
export class Direccion {
  @PrimaryGeneratedColumn() id: number;

  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'usuario_id' })
  usuario: Usuario;

  @Column({ type: 'varchar', default: 'Casa' }) alias: string;
  @Column({ type: 'varchar' }) direccion: string;
  @Column({ type: 'varchar' }) ciudad: string;
  @Column({ type: 'varchar' }) departamento: string;
  @Column({ name: 'codigo_postal', type: 'varchar', nullable: true }) codigoPostal: string | null;
  @Column({ type: 'boolean', default: false }) principal: boolean;
}

@Entity('pedidos')
export class Pedido {
  @PrimaryGeneratedColumn() id: number;

  @ManyToOne(() => Usuario)
  @JoinColumn({ name: 'usuario_id' })
  usuario: Usuario;

  @ManyToOne(() => Direccion, { nullable: true, eager: true })
  @JoinColumn({ name: 'direccion_id' })
  direccion: Direccion | null;

  @Column({ type: 'varchar', default: 'pendiente' })
  estado: 'pendiente' | 'pagado' | 'enviado' | 'entregado' | 'cancelado';

  @Column({ type: 'numeric', precision: 12, scale: 2, transformer: numerico }) total: number;

  @CreateDateColumn({ name: 'creado_en' }) creadoEn: Date;

  @OneToMany(() => PedidoItem, (i) => i.pedido)
  items: PedidoItem[];

  @OneToMany(() => Pago, (p) => p.pedido)
  pagos: Pago[];
}

@Entity('pedido_items')
export class PedidoItem {
  @PrimaryGeneratedColumn() id: number;

  @ManyToOne(() => Pedido, (p) => p.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'pedido_id' })
  pedido: Pedido;

  @ManyToOne(() => Producto, { eager: true })
  @JoinColumn({ name: 'producto_id' })
  producto: Producto;

  @Column({ type: 'int' }) cantidad: number;

  @Column({ name: 'precio_unitario', type: 'numeric', precision: 12, scale: 2, transformer: numerico })
  precioUnitario: number;
}

@Entity('pagos')
export class Pago {
  @PrimaryGeneratedColumn() id: number;

  @ManyToOne(() => Pedido, (p) => p.pagos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'pedido_id' })
  pedido: Pedido;

  @Column({ type: 'varchar' }) metodo: 'tarjeta' | 'pse' | 'nequi' | 'efectivo';
  @Column({ type: 'numeric', precision: 12, scale: 2, transformer: numerico }) monto: number;
  @Column({ type: 'varchar', default: 'pendiente' }) estado: 'pendiente' | 'aprobado' | 'rechazado';
  @Column({ type: 'varchar', nullable: true }) referencia: string | null;
  @CreateDateColumn({ name: 'creado_en' }) creadoEn: Date;
}
