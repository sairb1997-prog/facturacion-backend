import type { ConfigModuleOptions } from '@nestjs/config';
import { validateEnv } from './env.validation.js';

/**
 * Archivos `.env` que ConfigModule carga, de mayor a menor prioridad:
 *  - Desarrollo: `.env.development` (con respaldo de `.env`).
 *  - Producción (NODE_ENV=production): únicamente `.env`.
 */
export function configModuleOptions(): ConfigModuleOptions {
  const envFilePath =
    process.env.NODE_ENV === 'production'
      ? ['.env']
      : ['.env.development', '.env'];

  return { isGlobal: true, envFilePath, validate: validateEnv };
}
