import { describe, expect, it } from 'vitest';
import { validateEnv } from './env.validation.js';

const baseEnv = {
  DATABASE_URL: 'postgres://usuario:contrasena@localhost:5432/factupro',
  JWT_SECRET: 'x'.repeat(32),
  PORT: '3000',
  CORS_ORIGIN: 'http://localhost:4200',
};

describe('validateEnv', () => {
  it('acepta un entorno válido y devuelve el registro original', () => {
    expect(validateEnv({ ...baseEnv })).toEqual(baseEnv);
  });

  it('falla cuando DATABASE_URL falta', () => {
    const { DATABASE_URL: _omitted, ...withoutDatabaseUrl } = baseEnv;
    expect(() => validateEnv(withoutDatabaseUrl)).toThrow(/DATABASE_URL/u);
  });

  it('falla cuando JWT_SECRET es demasiado corto', () => {
    expect(() =>
      validateEnv({ ...baseEnv, JWT_SECRET: ' demasiado-corto' }),
    ).toThrow(/JWT_SECRET/u);
  });
});
