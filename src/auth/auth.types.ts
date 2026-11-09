/**
 * Sesión persistida que devuelven `POST /auth/login` y
 * `POST /auth/register`. Espeja la interfaz `AuthSession` del frontend
 * (`src/app/core/models/user.model.ts`), que la guarda en localStorage bajo la
 * clave `factupro.session` y considera la sesión vencida a las 12 h.
 */
import type { User } from '../users/user.model.js';

export interface AuthSession {
  /** Token JWT de acceso (se envía como `Authorization: Bearer <token>`). */
  token: string;
  /**
   * Token opaco de refresco. Se guarda hasheado en `refresh_tokens` y el
   * cliente lo envía a `POST /auth/logout` para borrar la sesión de la BD.
   */
  refreshToken: string;
  user: User;
  /** Momento de creación de la sesión, en milisegundos (epoch Unix). */
  createdAt: number;
}

/**
 * Le dice al paquete de autenticación cuál es el tipo de usuario del backend.
 * Los refresh tokens quedan habilitados (opción `refreshToken` en
 * `AuthenticationModule`), así que `TokenService.issue()` devuelve `TokenPair`.
 */
declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: User;
  }
}
