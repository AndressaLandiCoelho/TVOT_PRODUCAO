// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define os endpoints e a interface HTTP de metrics controller.
import { Controller, Get, Header } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '../../domain/role';
import { Roles } from '../auth/roles.decorator';
import { ObservabilityService } from './observability.service';

@Controller('metrics')
@ApiTags('Observabilidade')
@ApiBearerAuth('JWT-auth')
@Roles(Role.ADMIN)
export class MetricsController {
  // Inicializa a classe MetricsController e suas dependencias.
  constructor(private readonly observability: ObservabilityService) {}

  // Implementa a operacao metrics da classe MetricsController.
  @Get()
  @Header('Content-Type', 'text/plain; version=0.0.4')
  metrics(): Promise<string> {
    return this.observability.metrics();
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
