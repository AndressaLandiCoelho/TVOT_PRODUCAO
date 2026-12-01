// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Configura o modulo NestJS de reports module e registra suas dependencias.
import { Module } from '@nestjs/common';
import { GetPublicationReportUseCase } from './application/get-publication-report.use-case';
import { ReportRepository } from './domain/report.repository';
import { PrismaReportRepository } from './infrastructure/prisma-report.repository';
import { ReportsController } from './presentation/reports.controller';

@Module({
  controllers: [ReportsController],
  providers: [
    GetPublicationReportUseCase,
    { provide: ReportRepository, useClass: PrismaReportRepository },
  ],
})
export class ReportsModule {}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
