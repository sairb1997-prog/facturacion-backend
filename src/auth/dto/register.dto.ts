import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

/**
 * Datos que el formulario de registro envía a `POST /auth/register`.
 * Las reglas coinciden con las del frontend (contraseña de 8 a 128 caracteres).
 */
export class RegisterDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio.' })
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres.' })
  @MaxLength(80)
  name: string;

  @IsEmail({}, { message: 'Ingresa un correo válido.' })
  @MaxLength(254)
  email: string;

  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres.' })
  @MaxLength(128)
  password: string;
}
