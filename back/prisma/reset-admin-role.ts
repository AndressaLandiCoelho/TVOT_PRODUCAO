// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Atualiza as permissoes da conta administradora no banco local.

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.SEED_ADMIN_EMAIL ?? 'admin@tvot.local').toLowerCase();
  const admin = await prisma.user.findUnique({ where: { email } });

  if (!admin) {
    throw new Error(`Admin não encontrado: ${email}. Rode npx prisma db seed primeiro.`);
  }

  await prisma.$transaction(async (tx) => {
    await tx.userRole.deleteMany({ where: { userId: admin.id } });
    await tx.userRole.createMany({
      data: [
        { userId: admin.id, role: 'ADMIN' },
        { userId: admin.id, role: 'EDITOR' },
      ],
    });
  });

  console.log(`Papéis padrão restaurados (ADMIN + EDITOR): ${email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
