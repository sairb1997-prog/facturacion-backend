import { Injectable, NotFoundException } from '@nestjs/common';
import { UsersRepository } from './users.repository.js';
import type { User } from './user.model.js';

/**
 * Reglas de negocio sobre usuarios. La capa HTTP (controladores) y la de
 * datos (repositorio) nunca se hablan directamente.
 */
@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  /** Devuelve el usuario o lanza 404 si no existe. */
  async findById(id: string): Promise<User> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException(`No existe un usuario con el id ${id}.`);
    }
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findByEmail(email);
  }
}
