import { PrismaClient } from '@prisma/client';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

const TIMEZONE = 'Asia/Shanghai';
const prisma = new PrismaClient();

async function main() {
  const themes = await prisma.theme.findMany();
  console.log('Total themes:', themes.length);
  console.log('Themes:', JSON.stringify(themes, null, 2));

  const today = dayjs().tz(TIMEZONE);
  const startOfDay = today.startOf('day').toDate();
  const endOfDay = today.endOf('day').toDate();

  console.log('Query Range (Local):', {
    start: today.startOf('day').format(),
    end: today.endOf('day').format(),
  });
  console.log('Query Range (UTC for DB):', {
    startOfDay,
    endOfDay,
  });

  // Simulate ThemeService query
  const dateStr = dayjs().tz(TIMEZONE).format('YYYY-MM-DD');
  const found = await prisma.theme.findUnique({
    where: {
      date: dateStr,
    },
  });

  console.log('Found today theme:', found);
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
