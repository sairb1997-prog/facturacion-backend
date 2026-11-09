import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';
import { UsersRepository } from '../users/users.repository.js';
import type { User } from '../users/user.model.js';

/**
 * Segundo eslabón de autenticación: verifica tokens `Authorization: Bearer`.
 * La firma, `exp`, `iss` y `aud` se validan antes de que corra `validate()`,
 * que recarga el usuario desde `users` (un usuario eliminado pierde el
 * acceso de inmediato, aunque el token no haya expirado).
 */
@Injectable()
export class JwtAuth extends JwtBearerProvider<User> {
  constructor(
    private readonly usersRepository: UsersRepository,
    registry: AuthenticationRegistry,
  ) {
    super({ realm: 'factupro' });
    registry.registerProvider(this);
  }

  async validate({ sub }: JwtClaims): Promise<User | null> {
    return sub ? await this.usersRepository.findById(sub) : null;
  }
}
