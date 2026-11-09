import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '@nestjs/authentication';

/** Controlador raíz - Health check del API (público, sin autenticación requerida). */
@ApiTags('Health')
@Controller()
export class AppController {
  /**
   * Endpoint de salud para checks de despliegue y monitoreo del sistema.
   * Este endpoint no requiere autorización y es accesible públicamente.
   * Se utiliza por herramientas de monitoreo para verificar que la API está activa.
   * @returns Objeto con el estado del servicio y nombre del mismo
   */
  @Public()
  @ApiOkResponse({ 
    description: 'Verifica que la API FactuPro está operando correctamente',
    schema: {
      example: { status: 'ok', service: 'factupro-api' }
    }
  })
  @Get('/health')
  health(): { status: string; service: string } {
    return { status: 'ok', service: 'factupro-api' };
  }
}