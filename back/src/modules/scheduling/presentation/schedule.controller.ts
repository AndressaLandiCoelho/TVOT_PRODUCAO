// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define os endpoints e a interface HTTP de schedule controller.
import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOkResponse, ApiNotFoundResponse } from '@nestjs/swagger';
import { Role } from '../../../shared/domain/role';
import { AuthUser } from '../../../shared/presentation/auth/auth-user';
import { CurrentUser } from '../../../shared/presentation/auth/current-user.decorator';
import { Roles } from '../../../shared/presentation/auth/roles.decorator';
import { CreateScheduleEntryUseCase } from '../application/use-cases/create-schedule-entry.use-case';
import { DeleteScheduleEntryUseCase } from '../application/use-cases/delete-schedule-entry.use-case';
import { GetScheduleCalendarUseCase } from '../application/use-cases/get-schedule-calendar.use-case';
import { ListExpiredProgramPublicationsUseCase } from '../application/use-cases/list-expired-program-publications.use-case';
import { ListScheduleUseCase } from '../application/use-cases/list-schedule.use-case';
import { UpdateScheduleEntryUseCase } from '../application/use-cases/update-schedule-entry.use-case';
import { PaginationQuery } from '../../../shared/presentation/pagination.dto';
import { CreateScheduleEntryDto, GetScheduleCalendarQuery, ListScheduleQuery, UpdateScheduleEntryDto } from './dtos';

@Controller('schedule')
@ApiTags('Agendamento')
@ApiBearerAuth('JWT-auth')
@Roles(Role.EDITOR, Role.ADMIN)
export class ScheduleController {
  // Inicializa a classe ScheduleController e suas dependencias.
  constructor(
    private readonly createEntry: CreateScheduleEntryUseCase,
    private readonly updateEntry: UpdateScheduleEntryUseCase,
    private readonly deleteEntry: DeleteScheduleEntryUseCase,
    private readonly listSchedule: ListScheduleUseCase,
    private readonly getScheduleCalendar: GetScheduleCalendarUseCase,
    private readonly listExpiredProgramPublications: ListExpiredProgramPublicationsUseCase,
  ) {}

  // Cria ou converte create para o formato esperado.
  @Post()
  create(@Body() dto: CreateScheduleEntryDto, @CurrentUser() user: AuthUser) {
    return this.createEntry.execute({ ...dto, createdById: user.id });
  }

  /** ☆ ★ ✮ GET /schedule?date=2026-11-03 ou ?from=2026-11-01&to=2026-11-30 ☆ ★ ✮ */
  @Get()
  list(@Query() query: ListScheduleQuery) {
    return this.listSchedule.execute(query);
  }

  // Implementa a operacao calendar da classe ScheduleController.
  @Get('calendar')
  calendar(@Query() query: GetScheduleCalendarQuery) {
    return this.getScheduleCalendar.execute(query);
  }

  // Lista ou organiza list Expired Publications para uso pela aplicacao.
  @Get('program/:programId/expired-publications')
  listExpiredPublications(
    @Param('programId', ParseIntPipe) programId: number,
    @Query() query: PaginationQuery,
  ) {
    return this.listExpiredProgramPublications.execute(programId, query);
  }

  // Atualiza update conforme os dados recebidos.
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateScheduleEntryDto) {
    return this.updateEntry.execute({ id, ...dto });
  }

  // Remove remove de acordo com as regras da aplicacao.
  @Delete(':id')
  @ApiOkResponse({ description: 'Retorna { deleted: true, id }.' })
  @ApiNotFoundResponse({ description: 'Agendamento não encontrado.' })
  @HttpCode(200)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.deleteEntry.execute(id);
    return { deleted: true, id };
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
