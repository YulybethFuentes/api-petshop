import { IsInt, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CrearProductoDto {
  @IsInt() categoriaId: number;
  @IsOptional() @IsInt() marcaId?: number;
  @IsString() nombre: string;
  @IsOptional() @IsString() descripcion?: string;
  @IsNumber() @Min(0) precio: number;
  @IsInt() @Min(0) stock: number;
  @IsOptional() @IsString() imagenUrl?: string;
}

export class ActualizarProductoDto {
  @IsOptional() @IsInt() categoriaId?: number;
  @IsOptional() @IsInt() marcaId?: number;
  @IsOptional() @IsString() nombre?: string;
  @IsOptional() @IsString() descripcion?: string;
  @IsOptional() @IsNumber() @Min(0) precio?: number;
  @IsOptional() @IsInt() @Min(0) stock?: number;
  @IsOptional() @IsString() imagenUrl?: string;
}
