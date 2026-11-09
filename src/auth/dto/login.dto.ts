import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

/**
 * Cuerpo de `POST /auth/login`. Coincide con `LoginCredentials` del
 * frontend (`src/app/core/models/user.model.ts`). El mínimo de longitud de la
 * contraseña no se valida aquí para que una contraseña creada bajo reglas
 * antiguas todavía permita entrar.
 */
export class LoginDto {
  @IsEmail({}, { message: 'Ingresa un correo válido.' })
  @MaxLength(254)
  email: string;

  @IsString()
  @MinLength(1, { message: 'La contraseña es obligatoria.' })
  password: string;
}
