import {
  Column, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn,
} from 'typeorm';
import { Producto } from '../catalogo/entities';
import { Usuario } from '../usuarios/usuario.entity';

@Entity('carritos')
export class Carrito {
  @PrimaryGeneratedColumn() id: number;

  @OneToOne(() => Usuario)
  @JoinColumn({ name: 'usuario_id' })
  usuario: Usuario;

  @UpdateDateColumn({ name: 'actualizado_en' }) actualizadoEn: Date;

  @OneToMany(() => CarritoItem, (i) => i.carrito)
  items: CarritoItem[];
}

@Entity('carrito_items')
export class CarritoItem {
  @PrimaryGeneratedColumn() id: number;

  @ManyToOne(() => Carrito, (c) => c.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'carrito_id' })
  carrito: Carrito;

  @ManyToOne(() => Producto, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'producto_id' })
  producto: Producto;

  @Column({ type: 'int' }) cantidad: number;
}
