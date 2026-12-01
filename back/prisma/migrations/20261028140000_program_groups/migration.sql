-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
-- Adiciona grupos e a organizacao correspondente dos programas.
CREATE TABLE `programs` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(120) NOT NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `createdById` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    UNIQUE INDEX `programs_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `program_schedule_entries` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `programId` INTEGER NOT NULL,
    `scheduleEntryId` INTEGER NOT NULL,
    `position` INTEGER NOT NULL,
    UNIQUE INDEX `program_schedule_entries_scheduleEntryId_key`(`scheduleEntryId`),
    UNIQUE INDEX `program_schedule_entries_programId_position_key`(`programId`, `position`),
    INDEX `program_schedule_entries_programId_idx`(`programId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `programs` ADD CONSTRAINT `programs_createdById_fkey`
FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `program_schedule_entries` ADD CONSTRAINT `program_schedule_entries_programId_fkey`
FOREIGN KEY (`programId`) REFERENCES `programs`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `program_schedule_entries` ADD CONSTRAINT `program_schedule_entries_scheduleEntryId_fkey`
FOREIGN KEY (`scheduleEntryId`) REFERENCES `schedule_entries`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE `schedule_entry_history` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `scheduleEntryId` INTEGER NOT NULL,
    `publicationId` INTEGER NOT NULL,
    `publicationTitle` VARCHAR(150) NOT NULL,
    `publicationType` ENUM('IMAGE', 'VIDEO', 'LINK') NOT NULL,
    `publicationStatus` ENUM('DRAFT', 'READY') NOT NULL,
    `authorId` INTEGER NOT NULL,
    `authorName` VARCHAR(120) NOT NULL,
    `authorEmail` VARCHAR(190) NOT NULL,
    `channelId` INTEGER NOT NULL,
    `channelName` VARCHAR(100) NOT NULL,
    `date` DATE NOT NULL,
    `startMinute` INTEGER NOT NULL,
    `endMinute` INTEGER NOT NULL,
    `turnSeconds` INTEGER NOT NULL,
    `archivedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX `schedule_entry_history_date_idx`(`date`),
    INDEX `schedule_entry_history_publicationId_date_idx`(`publicationId`, `date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
