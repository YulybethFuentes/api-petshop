import { IsInt, Min } from 'class-validator';

export class AgregarItemDto {
  @IsInt() productoId: number;
  @IsInt() @Min(1) cantidad: number;
}

export class CambiarCantidadDto {
  @IsInt() @Min(1) cantidad: number;
}
