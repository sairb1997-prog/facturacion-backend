import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public, TokenService, type TokenPair } from '@nestjs/authentication';

@ApiTags('Auth')
@Controller('auth')
export class TokenController {
  constructor(private readonly tokenService: TokenService) {}

  /**
   * POST /auth/token/refresh
   *
   * Consume el refresh token (queda marcado como usado) y devuelve un par
   * nuevo: access token + refresh token sucesor de la misma familia.
   */
  @Public()
  @Post('token/refresh')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Renovar tokens',
    description: 'Rota el refresh token y emite un access token nuevo.',
  })
  @ApiResponse({ status: 200, description: 'Par de tokens renovado' })
  @ApiResponse({ status: 401, description: 'Refresh token inválido, vencido o reutilizado' })
  refresh(@Body('refreshToken') refreshToken: string): Promise<TokenPair> {
    return this.tokenService.refresh(refreshToken);
  }
}
