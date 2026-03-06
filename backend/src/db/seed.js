import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const SKILLS = [
  { name: 'Marketing', category: 'Business' },
  { name: 'Sales', category: 'Business' },
  { name: 'Finance', category: 'Business' },
  { name: 'Product Management', category: 'Tech' },
  { name: 'Software Development', category: 'Tech' },
  { name: 'Design', category: 'Tech' },
  { name: 'Data Analysis', category: 'Tech' },
  { name: 'Legal', category: 'Professional' },
  { name: 'Operations', category: 'Business' },
  { name: 'Customer Support', category: 'Business' },
];

async function main() {
  for (const s of SKILLS) {
    await prisma.skill.upsert({
      where: { name: s.name },
      create: s,
      update: {},
    });
  }
  console.log('Seeded skills:', SKILLS.length);

  const adminEmail = 'admin@codeher.com';
  const existing = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existing) {
    const hash = await bcrypt.hash('admin123', 10);
    await prisma.user.create({
      data: { email: adminEmail, passwordHash: hash, role: 'admin', name: 'Admin' },
    });
    console.log('Created admin user:', adminEmail, '(password: admin123)');
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
