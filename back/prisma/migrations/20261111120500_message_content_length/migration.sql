-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
-- Ajusta o limite de tamanho do conteudo das mensagens.
-- ☆ ★ ✮ Falha antes da alteração se houver mensagens antigas acima do novo limite. ☆ ★ ✮
CREATE TEMPORARY TABLE `_message_content_length_guard` (
  `check_id` TINYINT NOT NULL,
  UNIQUE KEY `existing_message_over_900_chars` (`check_id`)
);

INSERT INTO `_message_content_length_guard` (`check_id`)
SELECT 1
WHERE EXISTS (
  SELECT 1 FROM `publications`
  WHERE `type` = 'MESSAGE' AND CHAR_LENGTH(`content`) > 900
);

INSERT INTO `_message_content_length_guard` (`check_id`)
SELECT 1
WHERE EXISTS (
  SELECT 1 FROM `publications`
  WHERE `type` = 'MESSAGE' AND CHAR_LENGTH(`content`) > 900
);

DROP TEMPORARY TABLE `_message_content_length_guard`;

ALTER TABLE `publications`
MODIFY `content` VARCHAR(900) NULL;
-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
