import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import {
  AuthenticationStorage,
  type RefreshTokenRecord,
  type RefreshTokenStore,
} from '@nestjs/authentication';
import { and, eq, isNull, lt } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import {
  refreshTokens,
  type NewRefreshTokenRow,
  type RefreshTokenRow,
} from './schema.js';

/**
 * Implementación en PostgreSQL/Supabase del `RefreshTokenStore` de
 * `@nestjs/authentication`.
 *
 * La librería guarda el SHA-256 del token en `id` (nunca el token en claro) y
 * espera que la revocación de una familia invalide todos sus tokens. Aquí la
 * revocación **elimina las filas** de la familia: al cerrar sesión no queda
 * historial de refresh tokens.
 */
@Injectable()
export class DrizzleRefreshTokenStore implements RefreshTokenStore {
  constructor(
    @InjectDrizzle()
    private readonly db: NodePgDatabase,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ refreshTokens: this });
  }

  async getRefreshToken(id: string): Promise<RefreshTokenRecord | undefined> {
    const [row] = await this.db
      .select()
      .from(refreshTokens)
      .where(eq(refreshTokens.id, id))
      .limit(1);

    return row && toRecord(row);
  }

  async saveRefreshToken(record: RefreshTokenRecord): Promise<void> {
    // Mantiene la tabla acotada: las familias vencidas ya no pueden renovarse.
    await this.db
      .delete(refreshTokens)
      .where(lt(refreshTokens.family_expires_at, new Date()));

    const row: NewRefreshTokenRow = {
      id: record.id,
      family_id: record.familyId,
      user_id: record.userId,
      created_at: record.createdAt,
      expires_at: record.expiresAt,
      family_expires_at: record.familyExpiresAt,
      revoked: 'false',
      claims: JSON.stringify(record.claims ?? {}),
      ...(record.usedAt ? { used_at: record.usedAt } : {}),
    };

    await this.db.insert(refreshTokens).values(row);
  }

  /**
   * Compare-and-set atómico: solo una petición concurrente puede marcar el
   * token como usado. Las demás reciben `false` y la librería las trata como
   * reutilización (revoca la familia).
   */
  async markRefreshTokenUsed(id: string, at: Date): Promise<boolean> {
    const updated = await this.db
      .update(refreshTokens)
      .set({ used_at: at })
      .where(and(eq(refreshTokens.id, id), isNull(refreshTokens.used_at)))
      .returning({ id: refreshTokens.id });

    return updated.length > 0;
  }

  /** Borra todos los tokens de la familia: la sesión queda sin historial. */
  async revokeRefreshTokenFamily(familyId: string): Promise<void> {
    await this.db
      .delete(refreshTokens)
      .where(eq(refreshTokens.family_id, familyId));
  }

  /**
   * Una familia revocada ya no tiene filas, así que `getRefreshToken()` no
   * encuentra ninguno de sus tokens y la librería los rechaza como inválidos.
   */
  async isRefreshTokenFamilyRevoked(_familyId: string): Promise<boolean> {
    return false;
  }

  /** Borra todos los tokens del usuario (cerrar sesión en todos los equipos). */
  async revokeUserRefreshTokens(userId: string): Promise<void> {
    await this.db
      .delete(refreshTokens)
      .where(eq(refreshTokens.user_id, userId));
  }
}

/** Fila → registro que espera `@nestjs/authentication`. */
function toRecord(row: RefreshTokenRow): RefreshTokenRecord {
  return {
    id: row.id,
    familyId: row.family_id,
    userId: row.user_id,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    familyExpiresAt: row.family_expires_at,
    ...(row.used_at ? { usedAt: row.used_at } : {}),
    ...(row.claims ? { claims: parseClaims(row.claims) } : {}),
  };
}

/** `claims` se guarda como texto JSON; nunca debe romper el login si está mal. */
function parseClaims(raw: string): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}
