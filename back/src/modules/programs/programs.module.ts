// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Configura o modulo NestJS de programs module e registra suas dependencias.
import { Module } from '@nestjs/common';
import { PublicationsModule } from '../publications/publications.module';
import { AddProgramEntriesUseCase } from './application/use-cases/add-program-entries.use-case';
import { CreateProgramUseCase } from './application/use-cases/create-program.use-case';
import { DeleteProgramUseCase } from './application/use-cases/delete-program.use-case';
import { ListProgramsUseCase } from './application/use-cases/list-programs.use-case';
import { RemoveProgramEntryUseCase } from './application/use-cases/remove-program-entry.use-case';
import { UpdateProgramUseCase } from './application/use-cases/update-program.use-case';
import { RegenerateProgramLinkUseCase } from './application/use-cases/regenerate-program-link.use-case';
import { ProgramDeletionPort } from './application/program-deletion.port';
import { ProgramRepository } from './domain/program.repository';
import { PrismaProgramDeletionAdapter } from './infrastructure/prisma-program-deletion.adapter';
import { PrismaProgramRepository } from './infrastructure/prisma-program.repository';
import { ProgramsController } from './presentation/programs.controller';

@Module({
  imports: [PublicationsModule],
  controllers: [ProgramsController],
  providers: [
    CreateProgramUseCase,
    DeleteProgramUseCase,
    ListProgramsUseCase,
    UpdateProgramUseCase,
    AddProgramEntriesUseCase,
    RemoveProgramEntryUseCase,
    RegenerateProgramLinkUseCase,
    { provide: ProgramDeletionPort, useClass: PrismaProgramDeletionAdapter },
    { provide: ProgramRepository, useClass: PrismaProgramRepository },
  ],
  exports: [ProgramRepository],
})
export class ProgramsModule {}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
