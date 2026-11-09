import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public, TokenService } from '@nestjs/authentication';

/**
 * Cierre de sesión de un cliente de tokens.
 *
 * El refresh token es opaco y de un solo uso; `TokenService.revoke()` encuentra
 * su familia y la revoca. El store de PostgreSQL implementa esa revocación
 * **borrando las filas**, de modo que al cerrar sesión no queda historial en
 * `refresh_tokens`.
 */
@ApiTags('Auth')
@Controller('auth')
export class LogoutController {
  constructor(private readonly tokenService: TokenService) {}

  /**
   * POST /auth/logout
   *
   * Es público a propósito: el access token puede haber expirado y el cliente
   * igual debe poder cerrar su sesión con el refresh token.
   */
  @Public()
  @Post('logout')
  @HttpCode(204)
  @ApiOperation({
    summary: 'Cerrar sesión',
    description:
      'Elimina de refresh_tokens el refresh token de esta sesión (y su familia).',
  })
  @ApiResponse({
    status: 204,
    description: 'Sesión cerrada; el refresh token ya no existe en la BD',
  })
  async logout(@Body('refreshToken') refreshToken?: string): Promise<void> {
    if (!refreshToken) {
      return;
    }

    // `false` significa token desconocido o mal formado: no se revela (RFC 7009)
    // y la respuesta sigue siendo 204. Si el store falla, el error se propaga.
    await this.tokenService.revoke(refreshToken);
  }
}
