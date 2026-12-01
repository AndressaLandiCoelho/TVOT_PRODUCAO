-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
-- Adiciona janelas de horario a programacao dos programas.
ALTER TABLE `schedule_entries`
ADD COLUMN `programId` INTEGER NULL,
ADD INDEX `schedule_entries_programId_date_idx`(`programId`, `date`);

UPDATE `schedule_entries` AS `schedule`
INNER JOIN (
  SELECT `publicationId`, MIN(`programId`) AS `programId`
  FROM `program_publications`
  GROUP BY `publicationId`
  HAVING COUNT(DISTINCT `programId`) = 1
) AS `membership` ON `membership`.`publicationId` = `schedule`.`publicationId`
SET `schedule`.`programId` = `membership`.`programId`;

ALTER TABLE `schedule_entries`
ADD CONSTRAINT `schedule_entries_programId_fkey`
FOREIGN KEY (`programId`) REFERENCES `programs`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `schedule_entry_history`
ADD COLUMN `programId` INTEGER NULL,
ADD COLUMN `programName` VARCHAR(120) NULL;
-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
