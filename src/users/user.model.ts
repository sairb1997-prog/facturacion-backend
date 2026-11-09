/**
 * Modelo de usuario compartido por todo el backend.
 * Está alineado con `src/app/core/models/user.model.ts` del frontend.
 */

/** Rol admitido por el sistema. */
export type UserRole = 'admin' | 'operador';

/** Usuario tal como se expone fuera del backend (sin hash de contraseña). */
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}
