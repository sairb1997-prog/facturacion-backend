import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import type { User } from './user.model.js';
import { UsersService } from './users.service.js';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

/**
 * Controlador de usuarios - Requiere token JWT válido.
 * Todo este módulo está protegido por el guard global del AuthenticationModule.
 * Icono: 👥 (representa gestión de usuarios)
 */
@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * OBTENER USUARIO POR ID - Paso a paso:
   * 1. El AuthenticationGuard global valida el token Bearer del encabezado Authorization
   * 2. Verifica que el token sea válido y no haya expirado (15 min TTL)
   * 3. Extrae el user_id del payload del JWT
   * 4. Llama al UsersRepository para buscar el usuario por su UUID único
   * 5. Si el usuario no existe, lanza exception 404 Not Found
   * 6. Si el usuario existe, devuelve los datos públicos sin el hash de contraseña
   * 7. El response incluye: id, name, email, role, status, createdAt, updatedAt
   * 
   * Icono: 👤 (representa un usuario individual)
   * 
   * Seguridad: Requiere token JWT válido en encabezado Authorization: Bearer <token>.
   * Sin token auth, el guard global retorna 401 Unauthorized.
   */
  @Get(':id')
  @ApiOperation({ 
    summary: 'Obtener usuario por ID',
    description: 'Consulta los datos de un usuario específico por su identificador único'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Usuario encontrado y devuelto exitosamente',
    schema: {
      example: { 
        id: '123e4567-e89b-12d3-a456-426614174000', 
        name: 'Admin', 
        email: 'admin@factupro.com', 
        role: 'admin', 
        status: 'Activo' 
      }
    }
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Usuario no encontrado con el ID proporcionado',
    schema: {
      example: { message: 'No existe un usuario con el id proporcionado.' }
    }
  })
  @ApiBearerAuth('jwt-access')
  async getUser(@Param('id', ParseUUIDPipe) id: string): Promise<User> {
    return this.usersService.findById(id);
  }
}