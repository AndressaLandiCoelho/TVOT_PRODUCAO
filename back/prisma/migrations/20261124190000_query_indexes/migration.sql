-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
-- Adiciona indices para acelerar consultas frequentes da aplicacao.
CREATE INDEX `users_name_id_idx` ON `users`(`name`, `id`);

CREATE INDEX `publications_createdAt_id_idx` ON `publications`(`createdAt`, `id`);
CREATE INDEX `publications_status_createdAt_id_idx` ON `publications`(`status`, `createdAt`, `id`);
CREATE INDEX `publications_type_createdAt_id_idx` ON `publications`(`type`, `createdAt`, `id`);

CREATE INDEX `media_files_status_createdAt_idx` ON `media_files`(`status`, `createdAt`);
-- ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
