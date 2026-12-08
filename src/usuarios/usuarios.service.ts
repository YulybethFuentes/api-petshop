import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from './usuario.entity';

@Injectable()
export class UsuariosService {
  constructor(@InjectRepository(Usuario) private repo: Repository<Usuario>) {}

  findByEmail(email: string) {
    return this.repo.findOne({ where: { email: email.toLowerCase() } });
  }

  findById(id: number) {
    return this.repo.findOne({ where: { id } });
  }

  async findAll() {
    const lista = await this.repo.find({ order: { id: 'ASC' } });
    return lista.map(({ passwordHash, ...resto }) => resto);
  }

  create(data: Partial<Usuario>) {
    return this.repo.save(this.repo.create(data));
  }
}
