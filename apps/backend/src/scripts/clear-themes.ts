import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Clearing all themes...');
  await prisma.theme.deleteMany({});
  console.log('All themes deleted.');
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
