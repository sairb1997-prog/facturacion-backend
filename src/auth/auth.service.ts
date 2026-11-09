import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { UsersRepository } from '../users/users.repository.js';
import type { User, UserRole } from '../users/user.model.js';
import type { AuthSession } from './auth.types.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
  ) {}

  /**
   * Crea el usuario si el correo no está registrado. El correo queda tal cual
   * lo escribió el usuario: nadie ha probado que le pertenezca todavía.
   */
  async register(dto: RegisterDto): Promise<AuthSession> {
    const existing = await this.usersRepository.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Ese correo ya está registrado.');
    }

    const user = await this.usersRepository.create({
      name: dto.name,
      email: dto.email,
      passwordHash: await this.passwordHasher.hash(dto.password),
      role: 'operador' satisfies UserRole,
    });

    return this.startSession(user);
  }

  /**
   * Verifica credenciales. Sin cuenta registrada se verifica un hash ficticio,
   * así que una respuesta tarda lo mismo y dice lo mismo se uno u otro error:
   * ninguna de las dos revela qué correos tienen cuenta.
   */
  async login(dto: LoginDto): Promise<AuthSession> {
    const found = await this.usersRepository.findCredentials(dto.email);
    const valid = await this.passwordHasher.verify(dto.password, found?.passwordHash);
    if (!found?.passwordHash || !valid) {
      throw new UnauthorizedException('Credenciales incorrectas.');
    }

    // Si los costos del hash cambiaron desde que se guardó, se actualiza
    // ahora, mientras la contraseña está en claro.
    if (this.passwordHasher.needsRehash(found.passwordHash)) {
      await this.usersRepository.updatePasswordHash(
        found.user.id,
        await this.passwordHasher.hash(dto.password),
      );
    }

    return this.startSession(found.user);
  }

  /**
   * Emite access token y refresh token.
   *
   * `TokenService.issue()` guarda el refresh token en `refresh_tokens` a través
   * del `DrizzleRefreshTokenStore` (la librería lo hashea con SHA-256 antes de
   * persistirlo), así que aquí no se escribe nada a mano.
   */
  private async startSession(user: User): Promise<AuthSession> {
    const { accessToken, refreshToken } = await this.tokenService.issue(user.id, {
      method: 'password',
    });

    return { token: accessToken, refreshToken, user, createdAt: Date.now() };
  }
}