import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

const TIMEZONE = 'Asia/Shanghai';

@Injectable()
export class ThemeService {
  constructor(private prisma: PrismaService) {}

  async getTodayTheme() {
    const dateStr = dayjs().tz(TIMEZONE).format('YYYY-MM-DD');

    return this.prisma.theme.findUnique({
      where: {
        date: dateStr,
      },
    });
  }

  async findAll(page: number, limit: number, search?: string) {
    const skip = (page - 1) * limit;
    const today = dayjs().tz(TIMEZONE).format('YYYY-MM-DD');

    const where: any = {
      date: { lt: today },
    };

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { date: { contains: search } },
        {
          posts: {
            some: {
              user: {
                OR: [
                  { nickname: { contains: search } },
                  { username: { contains: search } },
                ],
              },
            },
          },
        },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.theme.findMany({
        where,
        orderBy: { date: 'desc' },
        skip,
        take: limit,
        include: {
          _count: {
            select: { posts: true },
          },
        },
      }),
      this.prisma.theme.count({ where }),
    ]);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
