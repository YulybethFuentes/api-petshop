import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString({ message: 'El nombre es obligatorio' })
  @MinLength(2, { message: 'El nombre es muy corto' })
  nombre: string;

  @IsEmail({}, { message: 'Correo inválido' })
  email: string;

  @IsString()
  @MinLength(6, { message: 'La contraseña debe tener mínimo 6 caracteres' })
  password: string;

  @IsOptional()
  @IsString()
  telefono?: string;
}

export class LoginDto {
  @IsEmail({}, { message: 'Correo inválido' })
  email: string;

  @IsString({ message: 'La contraseña es obligatoria' })
  password: string;
}
