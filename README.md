# facturacion-backend

Backend NestJS (TypeScript, ESM) del sistema de facturación e inventario
**FactuPro**. Sirve al frontend de Angular en
`../facturacion-frontend` desde la raíz (`http://localhost:3000`),
sin prefijo: las rutas son `http://localhost:3000/users`,
`http://localhost:3000/auth/login`, etc.

## Arquitectura

```
src/
├── main.ts               # Bootstrap: prefijo /api, CORS, ValidationPipe global
├── app.module.ts         # Módulo raíz: config, base de datos, autenticación
├── app.controller.ts     # GET /api  (health check)
├── config/
│   └── env.validation.ts # Variables de entorno validadas al arrancar
├── database/
│   └── schema.ts         # Tablas Drizzle (users; en el futuro: clients, products, invoices)
├── users/                # Módulo de usuarios
│   ├── user.model.ts     # Tipos User / UserRole (espejo del frontend)
│   ├── users.repository.ts # Único acceso a la tabla `users`
│   ├── users.service.ts  # Reglas de negocio
│   ├── users.controller.ts # GET /api/users/:id (con token)
│   └── users.module.ts
└── auth/                 # Módulo de autenticación
    ├── auth.controller.ts  # register / login / me
    ├── auth.service.ts     # Registro, verificación de credenciales, emisión de token
    ├── auth.types.ts       # Sesión (token + user + createdAt), igual que el frontend
    ├── jwt-auth.provider.ts # Verificación de `Authorization: Bearer <token>`
    └── dto/                # LoginDto, RegisterDto (class-validator)
```

Paquete de autenticación: [`@nestjs/authentication`](https://docs.nestjs.com/security/authentication).
Base de datos: [`@nestjs/drizzle`](https://docs.nestjs.com/data/drizzle) sobre
PostgreSQL (Supabase).

## Contrato con el frontend

El frontend guarda la sesión en localStorage bajo `factupro.session` y espera
`{ token, user: { id, name, email, role }, createdAt }`. El backend responde
exactamente con esa forma:

| Endpoint | Método | Request | Response |
| --- | --- | --- | --- |
| `/auth/register` | POST | `{ name, email, password }` | `AuthSession` |
| `/auth/login` | POST | `{ email, password }` | `AuthSession` |
| `/auth/me` | GET | header `Authorization: Bearer` | `User` |
| `/users/:id` | GET | header `Authorization: Bearer` | `User` |

Errores: `400` validación, `401` credenciales incorrectas (login), `403`
correo duplicado → `409`, token inválido → `401`, usuario inexistente → `404`.

La sesión del backend dura **12 h** (igual que el TTL que aplica el frontend).

## Puesta en marcha

1. Copia `.env.example` a `.env` y completa `DATABASE_URL` (Supabase) y
   `JWT_SECRET` (`openssl rand -base64 32`).
2. Crear las tablas (una vez):

   ```bash
   npm run db:migrate   # aplica ./drizzle a Supabase
   ```

3. `npm run start:dev` → http://localhost:3000/api

## Scripts útiles

| Comando | Acción |
| --- | --- |
| `npm run db:generate` | Genera el SQL de migración desde `src/database/schema.ts` |
| `npm run db:migrate` | Aplica las migraciones a la BD |
| `npm run db:studio` | Explora la BD en el navegador |
| `npm test` / `npm run test:e2e` | Vitest unitarios / e2e |
