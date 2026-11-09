import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { users, type NewUserRow, type UserRow } from '../database/schema.js';
import type { User, UserRole } from './user.model.js';

/** Datos de un usuario existente junto a su hash, para el login por contraseña. */
export interface UserCredentials {
  user: User;
  passwordHash: string | null;
}

/**
 * Único punto de acceso a la tabla `users`. Todo lo que devuelve son objetos
 * `User` sin el hash de la contraseña, para que nunca se filtre.
 */
@Injectable()
export class UsersRepository {
  constructor(
    @InjectDrizzle()
    private readonly db: NodePgDatabase,
  ) {}

  /** Crea un usuario y devuelve el `User` público. */
  async create(data: {
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
  }): Promise<User> {
    const row: NewUserRow = {
      name: data.name,
      email: normalizeEmail(data.email),
      passwordHash: data.passwordHash,
      role: data.role,
    };
    const [created] = await this.db.insert(users).values(row).returning();
    return toUser(created);
  }

  async findById(id: string): Promise<User | null> {
    const [row] = await this.db.select().from(users).where(eq(users.id, id));
    return row && toUser(row);
  }

  async findByEmail(email: string): Promise<User | null> {
    const [row] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, normalizeEmail(email)));
    return row && toUser(row);
  }

  /** Solo para el login por contraseña: devuelve también el hash. */
  async findCredentials(email: string): Promise<UserCredentials | null> {
    const [row] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, normalizeEmail(email)));
    return row && { user: toUser(row), passwordHash: row.passwordHash };
  }

  /** Usado cuando el hash guardado quedó obsoleto por un cambio de costos. */
  async updatePasswordHash(id: string, passwordHash: string): Promise<void> {
    await this.db
      .update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(users.id, id));
  }

}

/** Se pasa las direcciones por el mismo normalizado antes de compararlas. */
export const normalizeEmail = (email: string) =>
  email.trim().normalize('NFC').toLowerCase();

/** Fila de la base de datos → usuario público, sin el hash. */
function toUser({ id, name, email, role }: UserRow): User {
  return { id, name, email, role };
}