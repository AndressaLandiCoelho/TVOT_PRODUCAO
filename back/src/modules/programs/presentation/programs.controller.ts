// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Define os endpoints e a interface HTTP de programs controller.
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '../../../shared/domain/role';
import { PaginationQuery } from '../../../shared/presentation/pagination.dto';
import { AuthUser } from '../../../shared/presentation/auth/auth-user';
import { CurrentUser } from '../../../shared/presentation/auth/current-user.decorator';
import { Roles } from '../../../shared/presentation/auth/roles.decorator';
import { AddProgramEntriesUseCase } from '../application/use-cases/add-program-entries.use-case';
import { CreateProgramUseCase } from '../application/use-cases/create-program.use-case';
import { DeleteProgramUseCase } from '../application/use-cases/delete-program.use-case';
import { ListProgramsUseCase } from '../application/use-cases/list-programs.use-case';
import { RemoveProgramEntryUseCase } from '../application/use-cases/remove-program-entry.use-case';
import { UpdateProgramUseCase } from '../application/use-cases/update-program.use-case';
import { RegenerateProgramLinkUseCase } from '../application/use-cases/regenerate-program-link.use-case';
import { CreateProgramDto, ProgramPublicationIdsDto, UpdateProgramDto } from './dtos';

@Controller('programs')
@ApiTags('Programas')
@ApiBearerAuth('JWT-auth')
@Roles(Role.EDITOR, Role.ADMIN)
export class ProgramsController {
  // Inicializa a classe ProgramsController e suas dependencias.
  constructor(
    private readonly createProgram: CreateProgramUseCase,
    private readonly deleteProgram: DeleteProgramUseCase,
    private readonly listPrograms: ListProgramsUseCase,
    private readonly updateProgram: UpdateProgramUseCase,
    private readonly addEntries: AddProgramEntriesUseCase,
    private readonly removeEntry: RemoveProgramEntryUseCase,
    private readonly regenerateProgramLink: RegenerateProgramLinkUseCase,
  ) {}

  // Lista ou organiza list para uso pela aplicacao.
  @Get()
  list(@Query() query: PaginationQuery) { return this.listPrograms.execute(query); }

  // Cria ou converte create para o formato esperado.
  @Post()
  create(@Body() dto: CreateProgramDto, @CurrentUser() user: AuthUser) {
    return this.createProgram.execute({ ...dto, createdById: user.id });
  }

  // Remove delete de acordo com as regras da aplicacao.
  @Delete(':id')
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.deleteProgram.execute(id);
  }

  // Atualiza update conforme os dados recebidos.
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProgramDto) {
    return this.updateProgram.execute({ id, ...dto });
  }

  // Implementa a operacao player Link da classe ProgramsController.
  @Post(':id/player-link')
  playerLink(@Param('id', ParseIntPipe) id: number) {
    return this.regenerateProgramLink.execute(id);
  }

  // Implementa a operacao add da classe ProgramsController.
  @Post(':id/publications')
  add(@Param('id', ParseIntPipe) id: number, @Body() dto: ProgramPublicationIdsDto) {
    return this.addEntries.execute(id, dto.publicationIds);
  }

  // Remove remove de acordo com as regras da aplicacao.
  @Delete(':id/entries/:entryId')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Param('entryId', ParseIntPipe) entryId: number,
  ) {
    return this.removeEntry.execute(id, entryId);
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
