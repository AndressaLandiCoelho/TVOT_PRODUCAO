-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
-- Atualiza a relacao entre programas e publicacoes sem canais.
CREATE TABLE `program_publications` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `programId` INTEGER NOT NULL,
    `publicationId` INTEGER NOT NULL,
    `position` INTEGER NOT NULL,
    UNIQUE INDEX `program_publications_programId_position_key`(`programId`, `position`),
    INDEX `program_publications_programId_idx`(`programId`),
    INDEX `program_publications_publicationId_idx`(`publicationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO `program_publications` (`programId`, `publicationId`, `position`)
SELECT `links`.`programId`, `entries`.`publicationId`, `links`.`position`
FROM `program_schedule_entries` AS `links`
INNER JOIN `schedule_entries` AS `entries` ON `entries`.`id` = `links`.`scheduleEntryId`;

ALTER TABLE `program_publications`
ADD CONSTRAINT `program_publications_programId_fkey`
FOREIGN KEY (`programId`) REFERENCES `programs`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `program_publications`
ADD CONSTRAINT `program_publications_publicationId_fkey`
FOREIGN KEY (`publicationId`) REFERENCES `publications`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

DROP TABLE `program_schedule_entries`;

ALTER TABLE `schedule_entries` DROP FOREIGN KEY `schedule_entries_channelId_fkey`;
DROP INDEX `schedule_entries_channelId_date_idx` ON `schedule_entries`;
ALTER TABLE `schedule_entries` DROP COLUMN `channelId`;
DROP TABLE `channels`;

ALTER TABLE `schedule_entry_history`
MODIFY `channelId` INTEGER NULL,
MODIFY `channelName` VARCHAR(100) NULL;
-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
