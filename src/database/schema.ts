import { pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

/**
 * Tabla `users` de la base de datos (PostgreSQL/Supabase).
 * drizzle-kit genera las migraciones a partir de este archivo
 * (`npm run db:generate`).
 */
export const userRoleEnum = pgEnum('user_role', ['admin', 'operador']);

const at = (name: string) => timestamp(name, { withTimezone: true, mode: 'date' });

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  /** Hash scrypt de la contraseña; nunca sale de la base de datos al frontend. */
  passwordHash: text('password_hash').notNull(),
  role: userRoleEnum('role').notNull().default('operador'),
  createdAt: at('created_at').defaultNow().notNull(),
  updatedAt: at('updated_at').defaultNow().notNull(),
});

/**
 * Tabla de refresh tokens para `@nestjs/authentication`.
 *
 * `id` es el SHA-256 (hex) del token opaco: la librería nunca guarda el token
 * en claro. Cada token pertenece a una familia (`family_id`); al cerrar sesión
 * se eliminan todas las filas de esa familia, así que no queda historial.
 */
export const refreshTokens = pgTable('refresh_tokens', {
  id: text('id').primaryKey(),
  family_id: text('family_id').notNull(),
  user_id: text('user_id').notNull(),
  created_at: at('created_at').notNull(),
  expires_at: at('expires_at').notNull(),
  family_expires_at: at('family_expires_at').notNull(),
  used_at: at('used_at'),
  /** Conservada por compatibilidad con la tabla existente; el store no la usa. */
  revoked: text('revoked').notNull().default('false'),
  /** Claims de la sesión serializados como JSON. */
  claims: text('claims').notNull().default('{}'),
});

/** Fila tal como la devuelve la base de datos. */
export type UserRow = typeof users.$inferSelect;

/** Datos necesarios para insertar una fila nueva. */
export type NewUserRow = typeof users.$inferInsert;

/** Fila de refresh token tal como la devuelve la base de datos. */
export type RefreshTokenRow = typeof refreshTokens.$inferSelect;

/** Datos necesarios para insertar un nuevo refresh token. */
export type NewRefreshTokenRow = typeof refreshTokens.$inferInsert;