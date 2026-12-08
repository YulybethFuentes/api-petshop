import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

export const numerico = {
  to: (v: number) => v,
  from: (v: string | null) => (v === null ? v : parseFloat(v)),
};

@Entity('categorias')
export class Categoria {
  @PrimaryGeneratedColumn() id: number;
  @Column({ type: 'varchar' }) nombre: string;
  @Column({ type: 'text', nullable: true }) descripcion: string | null;
}

@Entity('marcas')
export class Marca {
  @PrimaryGeneratedColumn() id: number;
  @Column({ type: 'varchar' }) nombre: string;
}

@Entity('productos')
export class Producto {
  @PrimaryGeneratedColumn() id: number;

  @ManyToOne(() => Categoria, { eager: true })
  @JoinColumn({ name: 'categoria_id' })
  categoria: Categoria;

  @ManyToOne(() => Marca, { eager: true, nullable: true })
  @JoinColumn({ name: 'marca_id' })
  marca: Marca | null;

  @Column({ type: 'varchar' }) nombre: string;
  @Column({ type: 'text', nullable: true }) descripcion: string | null;
  @Column({ type: 'numeric', precision: 12, scale: 2, transformer: numerico }) precio: number;
  @Column({ type: 'int' }) stock: number;
  @Column({ name: 'imagen_url', type: 'text', nullable: true }) imagenUrl: string | null;
  @Column({ type: 'boolean', default: true }) activo: boolean;
}
