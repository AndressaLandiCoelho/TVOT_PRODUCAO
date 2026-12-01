-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
-- Cria a estrutura inicial de tabelas, indices e relacoes do banco.
-- ☆ ★ ✮ CreateTable ☆ ★ ✮
CREATE TABLE `users` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(120) NOT NULL,
    `email` VARCHAR(190) NOT NULL,
    `passwordHash` VARCHAR(100) NOT NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `playerTokenHash` CHAR(64) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_email_key`(`email`),
    UNIQUE INDEX `users_playerTokenHash_key`(`playerTokenHash`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ☆ ★ ✮ CreateTable ☆ ★ ✮
CREATE TABLE `user_roles` (
    `userId` INTEGER NOT NULL,
    `role` ENUM('ADMIN', 'EDITOR') NOT NULL,

    PRIMARY KEY (`userId`, `role`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ☆ ★ ✮ CreateTable ☆ ★ ✮
CREATE TABLE `media_files` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `mimeType` VARCHAR(100) NOT NULL,
    `originalName` VARCHAR(255) NOT NULL,
    `sizeBytes` INTEGER NOT NULL,
    `data` LONGBLOB NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ☆ ★ ✮ CreateTable ☆ ★ ✮
CREATE TABLE `publications` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(150) NOT NULL,
    `type` ENUM('IMAGE', 'VIDEO', 'LINK') NOT NULL,
    `status` ENUM('DRAFT', 'READY') NOT NULL DEFAULT 'DRAFT',
    `linkUrl` VARCHAR(2048) NULL,
    `displaySeconds` INTEGER NULL,
    `originalDurationSeconds` INTEGER NULL,
    `mediaFileId` INTEGER NULL,
    `createdById` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `publications_mediaFileId_key`(`mediaFileId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ☆ ★ ✮ CreateTable ☆ ★ ✮
CREATE TABLE `channels` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `description` VARCHAR(255) NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `channels_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ☆ ★ ✮ CreateTable ☆ ★ ✮
CREATE TABLE `schedule_entries` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `channelId` INTEGER NOT NULL,
    `publicationId` INTEGER NOT NULL,
    `date` DATE NOT NULL,
    `startMinute` INTEGER NOT NULL,
    `endMinute` INTEGER NOT NULL,
    `turnSeconds` INTEGER NOT NULL,
    `createdById` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `schedule_entries_channelId_date_idx`(`channelId`, `date`),
    INDEX `schedule_entries_publicationId_date_idx`(`publicationId`, `date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ☆ ★ ✮ AddForeignKey ☆ ★ ✮
ALTER TABLE `user_roles` ADD CONSTRAINT `user_roles_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- ☆ ★ ✮ AddForeignKey ☆ ★ ✮
ALTER TABLE `publications` ADD CONSTRAINT `publications_mediaFileId_fkey` FOREIGN KEY (`mediaFileId`) REFERENCES `media_files`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- ☆ ★ ✮ AddForeignKey ☆ ★ ✮
ALTER TABLE `publications` ADD CONSTRAINT `publications_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- ☆ ★ ✮ AddForeignKey ☆ ★ ✮
ALTER TABLE `schedule_entries` ADD CONSTRAINT `schedule_entries_channelId_fkey` FOREIGN KEY (`channelId`) REFERENCES `channels`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- ☆ ★ ✮ AddForeignKey ☆ ★ ✮
ALTER TABLE `schedule_entries` ADD CONSTRAINT `schedule_entries_publicationId_fkey` FOREIGN KEY (`publicationId`) REFERENCES `publications`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
