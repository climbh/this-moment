import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { TasksService } from '../tasks/tasks.service';
import 'dotenv/config';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const tasksService = app.get(TasksService);

  console.log('手动触发每日主题生成...');
  await tasksService.handleDailyThemeGeneration();
  console.log('完成.');

  await app.close();
}

void bootstrap();
