-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
-- Habilita publicacoes com conteudo de mensagem.
ALTER TABLE `publications`
MODIFY `type` ENUM('IMAGE', 'VIDEO', 'LINK', 'MESSAGE') NOT NULL,
ADD COLUMN `content` TEXT NULL;

ALTER TABLE `schedule_entry_history`
MODIFY `publicationType` ENUM('IMAGE', 'VIDEO', 'LINK', 'MESSAGE') NOT NULL;
-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
