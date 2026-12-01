-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
-- Move o token de acesso do player para o programa correspondente.
ALTER TABLE `users`
    DROP INDEX `users_playerTokenHash_key`,
    DROP COLUMN `playerTokenHash`;

ALTER TABLE `programs`
    ADD COLUMN `playerTokenHash` CHAR(64) NULL,
    ADD UNIQUE INDEX `programs_playerTokenHash_key`(`playerTokenHash`);
-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
