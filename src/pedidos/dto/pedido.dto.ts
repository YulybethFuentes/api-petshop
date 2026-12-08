import { IsBoolean, IsIn, IsInt, IsOptional, IsString } from 'class-validator';

export class CrearPedidoDto {
  @IsOptional() @IsInt() direccionId?: number;

  @IsIn(['tarjeta', 'pse', 'nequi', 'efectivo'], { message: 'Método de pago inválido' })
  metodoPago: 'tarjeta' | 'pse' | 'nequi' | 'efectivo';
}

export class CambiarEstadoDto {
  @IsIn(['pendiente', 'pagado', 'enviado', 'entregado', 'cancelado'])
  estado: 'pendiente' | 'pagado' | 'enviado' | 'entregado' | 'cancelado';
}

export class CrearDireccionDto {
  @IsOptional() @IsString() alias?: string;
  @IsString() direccion: string;
  @IsString() ciudad: string;
  @IsString() departamento: string;
  @IsOptional() @IsString() codigoPostal?: string;
  @IsOptional() @IsBoolean() principal?: boolean;
}
