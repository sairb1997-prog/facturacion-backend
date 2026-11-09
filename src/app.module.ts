import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthenticationModule } from '@nestjs/authentication';
import { DrizzleModule } from '@nestjs/drizzle';
import { drizzle } from 'drizzle-orm/node-postgres';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { AppController } from './app.controller.js';

const DURATION_UNITS = {
  ms: 1,
  s: 1_000,
  m: 60_000,
  h: 3_600_000,
  d: 86_400_000,
  w: 604_800_000,
} as const;

/**
 * Convierte una duración como `"15m"` o `"15d"` a milisegundos.
 * Si la variable de entorno no existe se usa `fallback`; si existe pero es
 * inválida, falla al arrancar en vez de emitir tokens con una vida equivocada.
 */
function parseTtlToMs(
  ttlStr: string | undefined,
  fallback: `${number}${keyof typeof DURATION_UNITS}`,
): number {
  const value = (ttlStr ?? fallback).trim();
  const match = /^(\d+)(ms|s|m|h|d|w)$/.exec(value);
  if (!match) {
    throw new Error(
      `Duración inválida "${value}". Usa, por ejemplo, "15m" o "15d".`,
    );
  }
  return Number(match[1]) * DURATION_UNITS[match[2] as keyof typeof DURATION_UNITS];
}

@Module({
  imports: [
    // Configuración global de variables de entorno
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env.development', '.env'] }),

    // Base de datos
    DrizzleModule.forRootAsync({
      useFactory: (configService: ConfigService) => ({
        drizzle,
        connection: configService.getOrThrow<string>('DATABASE_URL'),
        prepare: false,
      }),
      inject: [ConfigService],
    }),

    // Módulo de autenticación con tokens access + refresh
    AuthenticationModule.forRoot({
      // Access token: 15 minutos por defecto.
      accessToken: {
        key: process.env.JWT_SECRET!,
        ttl: parseTtlToMs(process.env.JWT_ACCESS_TOKEN_TTL, '15m'),
        issuer: 'factupro-api',
        audience: 'factupro-web',
      },
      // Refresh token: 15 días por defecto (la familia dura 90 días).
      refreshToken: {
        ttl: parseTtlToMs(process.env.JWT_REFRESH_TOKEN_TTL, '15d'),
      },
    }),

    UsersModule,
    AuthModule,
  ],
  controllers: [AppController],
})
export class AppModule {}