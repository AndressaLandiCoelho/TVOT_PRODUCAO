// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Configura o modulo NestJS de scheduling module e registra suas dependencias.
import { Module } from '@nestjs/common';
import { PublicationsModule } from '../publications/publications.module';
import { ProgramsModule } from '../programs/programs.module';
import { CreateScheduleEntryUseCase } from './application/use-cases/create-schedule-entry.use-case';
import { DeleteScheduleEntryUseCase } from './application/use-cases/delete-schedule-entry.use-case';
import { GetScheduleCalendarUseCase } from './application/use-cases/get-schedule-calendar.use-case';
import { ListExpiredProgramPublicationsUseCase } from './application/use-cases/list-expired-program-publications.use-case';
import { ListScheduleUseCase } from './application/use-cases/list-schedule.use-case';
import { UpdateScheduleEntryUseCase } from './application/use-cases/update-schedule-entry.use-case';
import { PublicationCatalog } from './domain/catalogs';
import { ScheduleRepository } from './domain/schedule.repository';
import { PublicationCatalogAdapter } from './infrastructure/catalog-adapters';
import { PrismaScheduleRepository } from './infrastructure/prisma-schedule.repository';
import { ScheduleController } from './presentation/schedule.controller';

@Module({
  imports: [PublicationsModule, ProgramsModule],
  controllers: [ScheduleController],
  providers: [
    CreateScheduleEntryUseCase,
    UpdateScheduleEntryUseCase,
    DeleteScheduleEntryUseCase,
    GetScheduleCalendarUseCase,
    ListExpiredProgramPublicationsUseCase,
    ListScheduleUseCase,
    { provide: ScheduleRepository, useClass: PrismaScheduleRepository },
    { provide: PublicationCatalog, useClass: PublicationCatalogAdapter },
  ],
  exports: [ScheduleRepository],
})
export class SchedulingModule {}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
