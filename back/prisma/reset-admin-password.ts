// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Atualiza a senha da conta administradora usando as variaveis de ambiente.

import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.SEED_ADMIN_EMAIL ?? 'admin@tvot.local').toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD ?? 'Troque123senha';

  if (password.length < 8) {
    throw new Error('SEED_ADMIN_PASSWORD deve ter pelo menos 8 caracteres.');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const admin = await prisma.user.findUnique({ where: { email } });

  if (!admin) {
    throw new Error(`Admin não encontrado: ${email}. Rode npx prisma db seed primeiro.`);
  }

  await prisma.user.update({
    where: { email },
    data: { active: true, passwordHash },
  });

  await prisma.userRole.upsert({
    where: { userId_role: { userId: admin.id, role: 'ADMIN' } },
    update: {},
    create: { userId: admin.id, role: 'ADMIN' },
  });

  console.log(`Senha do admin restaurada: ${email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
