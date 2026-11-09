import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { defineConfig } from 'drizzle-kit';

/**
 * drizzle-kit solo carga `.env` automáticamente. Aquí levantamos los archivos
 * a mano (.env.development pisa a .env), para que las migraciones usen las
 * credenciales de desarrollo.
 */
const loadEnvFile = (path: string) => {
  try {
    Object.assign(process.env, parseEnv(readFileSync(path, 'utf8')));
  } catch {
    // El archivo no existe: se usa solo el entorno del proceso.
  }
};
loadEnvFile('.env');
loadEnvFile('.env.development');
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/database/schema.ts',
  out: './drizzle',
  dbCredentials: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL!,
  },
});
