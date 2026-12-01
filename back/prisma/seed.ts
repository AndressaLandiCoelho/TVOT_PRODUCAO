// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Popula o banco de dados com os dados iniciais do projeto.
// ☆ ★ ✮ Cria o primeiro usuário (ADMIN + EDITOR). ☆ ★ ✮
// ☆ ★ ✮ Rode com: npx prisma db seed ☆ ★ ✮
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Implementa a operacao main.
async function main() {
  const email = (process.env.SEED_ADMIN_EMAIL ?? 'admin@tvot.local').toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!password || password.length < 8) {
    throw new Error('Defina SEED_ADMIN_PASSWORD no .env (mínimo 8 caracteres).');
  }
  const passwordHash = await bcrypt.hash(password, 10);

  const admin = await prisma.user.upsert({
    where: { email },
    update: { active: true },
    create: {
      name: 'Administrador',
      email,
      passwordHash,
      roles: { create: [{ role: 'ADMIN' }, { role: 'EDITOR' }] },
    },
  });

  await Promise.all(
    (['ADMIN', 'EDITOR'] as const).map((role) =>
      prisma.userRole.upsert({
        where: { userId_role: { userId: admin.id, role } },
        update: {},
        create: { userId: admin.id, role },
      }),
    ),
  );

  console.log(`Seed ok. Admin ativo: ${email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
