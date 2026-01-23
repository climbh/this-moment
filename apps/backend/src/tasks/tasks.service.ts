import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { generateDailyTheme } from '@this-moment/ai-agent';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

const TIMEZONE = 'Asia/Shanghai';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(private readonly prisma: PrismaService) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleDailyThemeGeneration() {
    this.logger.debug('Starting daily theme generation...');

    try {
      // 使用 dayjs 获取当前时区（上海）的今天日期字符串 YYYY-MM-DD
      const dateStr = dayjs().tz(TIMEZONE).format('YYYY-MM-DD');

      this.logger.debug(`Checking theme for date: ${dateStr}`);

      const existingTheme = await this.prisma.theme.findUnique({
        where: {
          date: dateStr,
        },
      });

      if (existingTheme) {
        this.logger.log('Theme for today already exists. Skipping generation.');
        return;
      }

      const recentThemes = await this.getRecentThemes();

      const themeData = await generateDailyTheme({
        themeTitles: recentThemes.map((theme) => theme.title),
      });

      const newTheme = await this.prisma.theme.create({
        data: {
          title: themeData.title,
          subtitle: themeData.subtitle,
          description: themeData.description,
          date: dateStr, // 直接存入 YYYY-MM-DD
        },
      });

      this.logger.log(
        `${dayjs().tz(TIMEZONE).format('YYYY-MM-DD')}主题信息: ${newTheme.title}`,
      );
    } catch (error) {
      this.logger.error('Failed to generate daily theme', error);
    }
  }

  // 获取最近的30条主题
  async getRecentThemes(limit: number = 30) {
    return this.prisma.theme.findMany({
      orderBy: {
        date: 'desc',
      },
      take: limit,
    });
  }
}
