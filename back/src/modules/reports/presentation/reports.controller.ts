// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define os endpoints e a interface HTTP de reports controller.
import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '../../../shared/domain/role';
import { ValidationError } from '../../../shared/domain/errors';
import { Roles } from '../../../shared/presentation/auth/roles.decorator';
import { GetPublicationReportUseCase } from '../application/get-publication-report.use-case';
import { PublicationReportQuery } from './dtos';

@Controller('reports')
@ApiTags('Relatórios')
@ApiBearerAuth('JWT-auth')
@Roles(Role.EDITOR, Role.ADMIN)
export class ReportsController {
  // Inicializa a classe ReportsController e suas dependencias.
  constructor(private readonly getReport: GetPublicationReportUseCase) {}

  // Implementa a operacao publications da classe ReportsController.
  @Get('publications')
  publications(@Query() query: PublicationReportQuery) {
    if (query.from > query.to) {
      throw new ValidationError('A data inicial deve ser anterior ou igual à data final.');
    }
    return this.getReport.execute(query);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
