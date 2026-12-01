-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
-- Remove os bytes de midia do banco para manter os arquivos em disco.
ALTER TABLE `media_files`
    ADD COLUMN `status` ENUM('PENDING', 'READY') NOT NULL DEFAULT 'READY',
    DROP COLUMN `data`;
-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
