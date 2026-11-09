// class-validator/class-transformer leen los decoradores vía reflect-metadata;
// en la app lo carga Nest, aquí garantizamos que cualquier consumidor lo tenga.
import 'reflect-metadata';

import { plainToInstance } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  validateSync,
} from 'class-validator';

/**
 * Variables de entorno requeridas por el proyecto. `ConfigModule` llama a
 * `validateEnv` al arrancar: si falta una variable, la aplicación no inicia.
 */
export class EnvironmentVariables {
  @IsString({ message: 'DATABASE_URL: URL de conexión a PostgreSQL obligatoria.' })
  @IsNotEmpty()
  DATABASE_URL: string;

  @IsString()
  @MinLength(32, {
    message: 'JWT_SECRET debe tener al menos 32 caracteres (openssl rand -base64 32).',
  })
  JWT_SECRET: string;

  // Validado como string: es así como llega de .env, y evita depender de la
  // conversión implícita de class-transformer (no disponible bajo tsx).
  @IsOptional()
  @IsString()
  PORT?: string;

  @IsOptional()
  @IsString()
  CORS_ORIGIN?: string;
}

/** Casteos deshabilitados para no revisar cada campo a mano. */
type EnvRecord = Record<string, string | undefined>;
type CastInput = { [K in keyof EnvRecord]: unknown };

export function validateEnv(config: CastInput): EnvRecord {
  const validated = plainToInstance(EnvironmentVariables, config, {
    exposeDefaultValues: true,
    enableImplicitConversion: true,
  });

  const errors = validateSync(validated, { skipMissingProperties: false });
  if (errors.length > 0) {
    const details = errors
      .flatMap((error) => Object.values(error.constraints ?? {}))
      .join(' | ');
    throw new Error(`Variables de entorno inválidas: ${details}`);
  }

  // Se devuelve el registro original para que las demás variables que las
  // librerías lean de process.env sigan disponibles.
  return config as EnvRecord;
}
