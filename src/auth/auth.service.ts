import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsuariosService } from '../usuarios/usuarios.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(private usuarios: UsuariosService, private jwt: JwtService) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    if (await this.usuarios.findByEmail(email))
      throw new ConflictException('El correo ya está registrado');

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const u = await this.usuarios.create({
      nombre: dto.nombre,
      email,
      passwordHash,
      telefono: dto.telefono ?? null,
    });
    return { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol };
  }

  async login(dto: LoginDto) {
    const u = await this.usuarios.findByEmail(dto.email);
    const ok = u && u.activo && (await bcrypt.compare(dto.password, u.passwordHash));
    if (!u || !ok) throw new UnauthorizedException('Correo o contraseña incorrectos');

    const token = await this.jwt.signAsync({ sub: u.id, email: u.email, rol: u.rol });
    return { token, user: { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol } };
  }

  async perfil(id: number) {
    const u = await this.usuarios.findById(id);
    if (!u) throw new UnauthorizedException();
    return { id: u.id, nombre: u.nombre, email: u.email, telefono: u.telefono, rol: u.rol };
  }
}
