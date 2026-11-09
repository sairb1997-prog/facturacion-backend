import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import type { User } from '../users/user.model.js';
import { AuthService } from './auth.service.js';
import type { AuthSession } from './auth.types.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

/** Controlador de autenticación - Rutas públicas (sin token JWT) */
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * REGISTRO DE USUARIO - Paso a paso:
   * 1. Recibe los datos: name, email y password en el cuerpo de la petición
   * 2. Verifica que el correo no esté ya registrado en la base de datos
   * 3. Si el correo existe, lanza un error de conflicto (409)
   * 4. Si no existe, hashea la contraseña usando bcrypt con costos optimizados
   * 5. Crea el registro en la tabla users con role por defecto 'operador'
   * 6. Emite los tokens de acceso y refresco asociados al nuevo usuario
   * 7. Devuelve la sesión completa con access token, user y createdAt
   * 
   * Icono: 📝 (representa creación de registro)
   * 
   * Seguridad: El endpoint es público (no requiere token) pero valida que
   * el correo no esté duplicado para evitar cuentas existentes.
   */
  @Public()
  @Post('register')
  @HttpCode(201)
  @ApiOperation({ 
    summary: 'Registro de nuevo usuario',
    description: 'Crea una nueva cuenta en el sistema FactuPro'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Usuario registrado exitosamente con tokens de sesión',
    schema: {
      example: {
        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        refreshToken: '3f786850e387550fdab836ed7e6dc881de23001b...',
        user: { id: 'uuid', name: 'Admin', email: 'admin@factupro.com', role: 'admin' },
        createdAt: 1704067200000
      }
    }
  })
  @ApiBearerAuth('jwt-access') // Aunque es público, se Documenta el schema del token
  async register(@Body() body: RegisterDto): Promise<AuthSession> {
    return this.authService.register(body);
  }

  /**
   * INICIO DE SESIÓN - Paso a paso:
   * 1. Recibe email y password en el cuerpo de la petición
   * 2. Busca el usuario en la tabla users por el correo electrónico (normalizado)
   * 3. Si no encuentra el usuario, lanza error 401 (credenciales inválidas)
   * 4. Si encuentra el usuario, verifica la contraseña contra el hash almacenado
   * 5. Si la contraseña es incorrecta, lanza error 401
   * 6. Si la contraseña es correcta, verifica si es necesario rehash por cambios de costo
   * 7. Actualiza el hash si los costos cambiaron (mientras la contraseña está en claro)
   * 8. Emite access token (TTL: 15 minutos) y refresh token (TTL: 15 días)
   * 9. El store de la librería guarda el SHA-256 del refresh token en refresh_tokens
   * 10. Devuelve la sesión con ambos tokens y datos del usuario
   * 
   * Icono: 🔑 (representa autenticación y tokens)
   * 
   * Seguridad: Fin público intencional: no revela si un correo tiene o no cuenta,
   * el tiempo de respuesta es constante para ambos casos.
   */
  @Public()
  @Post('login')
  @HttpCode(200)
  @ApiOperation({ 
    summary: 'Inicio de sesión',
    description: 'Autentica al usuario y genera tokens de acceso y refresco'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Login exitoso - Se devuelven access token (15 min) y refresh token (15 días)',
    schema: {
      example: {
        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        refreshToken: '3f786850e387550fdab836ed7e6dc881de23001b...',
        user: { id: 'uuid', name: 'Admin', email: 'admin@factupro.com', role: 'admin' },
        createdAt: 1704067200000
      }
    }
  })
  @ApiBearerAuth('jwt-access') // Documentado aunque el endpoint sea público
  async login(@Body() body: LoginDto): Promise<AuthSession> {
    return this.authService.login(body);
  }

  /**
   * PERFIL DE USUARIO ACTUAL - Paso a paso:
   * 1. El AuthenticationGuard global valida el token del encabezado Authorization
   * 2. Extrae el payload del JWT (firmado con JWT_SECRET)
   * 3. Verifica que el token no esté expirado (TTL: 15 minutos)
   * 4. Obtiene el user_id del payload y carga el usuario de la base de datos
   * 5. Elimina el hash de contraseña de la respuesta (no se envía al frontend)
   * 6. Devuelve solo los datos públicos: id, name, email, role
   * 
   * Icono: 👤 (representa perfil de usuario)
   * 
   * Seguridad: Requiere token Bearer válido en el encabezado Authorization.
   * Sin token, el guard global retorna 401.
   */
  @Get('me')
  @HttpCode(200)
  @ApiOperation({ 
    summary: 'Obtener perfil del usuario actual',
    description: 'Devuelve los datos públicos del usuario autenticado'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Perfil del usuario obtenido exitosamente sin contraseña',
    schema: {
      example: { id: 'uuid', name: 'Admin', email: 'admin@factupro.com', role: 'admin' }
    }
  })
  @ApiBearerAuth('jwt-access')
  me(@CurrentUser() user: User): User {
    return user;
  }
}